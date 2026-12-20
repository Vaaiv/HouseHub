// REPOSITORY: all the SQL for houses and their members.
// Nothing else in the houses module talks to the database.

import { pool } from '../../db/pool'

export type Role = 'owner' | 'member'

export type MemberRecord = {
  id: string // the user's id
  name: string
  role: Role
  color: string
  joinedAt: Date
}

export type HouseRecord = {
  id: string
  name: string
  joinCode: string
  members: MemberRecord[]
}

// Which house a user is in, and as what.
export type Membership = {
  houseId: string
  role: Role
}

type HouseRow = {
  id: string
  name: string
  join_code: string
}

type MemberRow = {
  user_id: string
  name: string
  role: Role
  avatar_color: string
  joined_at: Date
}

// ---------- Reading ----------

export async function findMembershipByUserId(userId: string): Promise<Membership | null> {
  const result = await pool.query<{ house_id: string; role: Role }>(
    'SELECT house_id, role FROM house_members WHERE user_id = $1',
    [userId],
  )
  if (result.rows.length === 0) {
    return null
  }
  return { houseId: result.rows[0].house_id, role: result.rows[0].role }
}

// A house together with everyone in it.
// Two simple queries are easier to read than one clever one, and fast enough here.
export async function findHouseById(houseId: string): Promise<HouseRecord | null> {
  const houseResult = await pool.query<HouseRow>('SELECT id, name, join_code FROM houses WHERE id = $1', [houseId])
  if (houseResult.rows.length === 0) {
    return null
  }

  // ORDER BY joined_at: the owner first, then everyone in the order they joined.
  // (This order is also what the weekly chore rotation will use.)
  const membersResult = await pool.query<MemberRow>(
    `SELECT hm.user_id, u.name, hm.role, hm.avatar_color, hm.joined_at
     FROM house_members hm
     JOIN users u ON u.id = hm.user_id
     WHERE hm.house_id = $1
     ORDER BY hm.joined_at`,
    [houseId],
  )

  const house = houseResult.rows[0]
  return {
    id: house.id,
    name: house.name,
    joinCode: house.join_code,
    members: membersResult.rows.map((row) => ({
      id: row.user_id,
      name: row.name,
      role: row.role,
      color: row.avatar_color,
      joinedAt: row.joined_at,
    })),
  }
}

export async function findHouseIdByJoinCode(joinCode: string): Promise<string | null> {
  const result = await pool.query<{ id: string }>('SELECT id FROM houses WHERE join_code = $1', [joinCode])
  if (result.rows.length === 0) {
    return null
  }
  return result.rows[0].id
}

export async function countMembers(houseId: string): Promise<number> {
  // COUNT comes back from PostgreSQL as text (it can be huge), so we turn it into a number.
  const result = await pool.query<{ count: string }>('SELECT COUNT(*) FROM house_members WHERE house_id = $1', [
    houseId,
  ])
  return Number(result.rows[0].count)
}

// ---------- Writing ----------

// Creating a house is TWO inserts: the house, then its owner's membership.
// They must succeed or fail TOGETHER. If the second one failed on its own,
// we'd be left with a house that has nobody in it.
//
// A TRANSACTION makes that happen:
//   BEGIN    → start. Nothing is permanent yet.
//   COMMIT   → everything worked: save all of it at once.
//   ROLLBACK → something failed: undo all of it, as if it never happened.
//
// A transaction must run on ONE connection, so we borrow one from the pool
// (pool.connect) instead of using pool.query, which may pick a different
// connection each time.
export async function createHouseWithOwner(
  name: string,
  joinCode: string,
  ownerId: string,
  ownerColor: string,
): Promise<string> {
  const client = await pool.connect()
  try {
    await client.query('BEGIN')

    const houseResult = await client.query<{ id: string }>(
      'INSERT INTO houses (name, join_code, created_by) VALUES ($1, $2, $3) RETURNING id',
      [name, joinCode, ownerId],
    )
    const houseId = houseResult.rows[0].id

    await client.query(
      `INSERT INTO house_members (house_id, user_id, role, avatar_color)
       VALUES ($1, $2, 'owner', $3)`,
      [houseId, ownerId, ownerColor],
    )

    await client.query('COMMIT')
    return houseId
  } catch (error) {
    await client.query('ROLLBACK')
    throw error // the service decides what this error means
  } finally {
    // ALWAYS give the connection back, success or failure.
    // Forgetting this "leaks" connections until the pool runs dry and the app freezes.
    client.release()
  }
}

// One insert, so no transaction needed: it either happens or it doesn't.
export async function addMember(houseId: string, userId: string, color: string): Promise<void> {
  await pool.query(
    `INSERT INTO house_members (house_id, user_id, role, avatar_color)
     VALUES ($1, $2, 'member', $3)`,
    [houseId, userId, color],
  )
}

export async function renameHouse(houseId: string, name: string): Promise<void> {
  await pool.query('UPDATE houses SET name = $1 WHERE id = $2', [name, houseId])
}
