// SERVICE: the rules for houses.
//   - You can only be in ONE house.
//   - Whoever creates a house is its owner.
//   - Only the owner can rename it.
//   - Anyone with the join code can join.
// It knows nothing about HTTP (no req/res) and nothing about SQL (that's the repository).

import { randomInt } from 'node:crypto'
import { AppError } from '../../common/AppError'
import { isUniqueViolation, violatedConstraint } from '../../db/errors'
import * as housesRepository from './houses.repository'
import type { HouseRecord, Role } from './houses.repository'

// ---------- What we send to the client ----------

export type PublicMember = {
  id: string
  name: string
  role: Role
  color: string
}

export type PublicHouse = {
  id: string
  name: string
  joinCode: string
  members: PublicMember[]
}

function toPublicHouse(house: HouseRecord): PublicHouse {
  return {
    id: house.id,
    name: house.name,
    joinCode: house.joinCode,
    members: house.members.map((m) => ({ id: m.id, name: m.name, role: m.role, color: m.color })),
  }
}

// ---------- Helpers ----------

// Avatar colors, handed out in order as people join.
// We store plain color NAMES, not CSS classes: how a color looks on screen is the
// frontend's job. The backend shouldn't know the frontend uses Tailwind.
const AVATAR_COLORS = ['sky', 'violet', 'rose', 'teal', 'amber', 'indigo', 'pink', 'lime']

function pickColor(position: number): string {
  // % (remainder) starts over from the first color when we run out.
  return AVATAR_COLORS[position % AVATAR_COLORS.length]
}

// Letters like O, I and digits 0, 1 are left out because they're easy to mix up.
const JOIN_CODE_CHARACTERS = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'

// randomInt comes from Node's crypto module: a CRYPTOGRAPHICALLY SECURE random generator.
// Math.random() is predictable enough that someone could guess the next codes.
// 32 characters, 6 positions → 32^6 ≈ 1 billion possible codes.
function makeJoinCode(): string {
  let code = ''
  for (let i = 0; i < 6; i++) {
    code += JOIN_CODE_CHARACTERS[randomInt(JOIN_CODE_CHARACTERS.length)]
  }
  return code
}

// The database names our UNIQUE rules automatically (see db/errors.ts).
const JOIN_CODE_TAKEN = 'houses_join_code_key'
const ALREADY_IN_A_HOUSE = 'house_members_user_id_key'

async function loadHouse(houseId: string): Promise<PublicHouse> {
  const house = await housesRepository.findHouseById(houseId)
  if (!house) {
    throw new AppError(404, 'House not found.')
  }
  return toPublicHouse(house)
}

// ---------- The actions ----------

export async function createHouse(userId: string, name: string): Promise<PublicHouse> {
  // A friendly early check. The database's UNIQUE (user_id) rule is the real
  // guarantee: if two "create" clicks arrive at the same moment, both can pass
  // this check, but only one insert will succeed (see the catch below).
  const membership = await housesRepository.findMembershipByUserId(userId)
  if (membership) {
    throw new AppError(409, "You're already in a house.")
  }

  // Random codes can, very rarely, repeat. If the code is taken, try a new one.
  const MAX_ATTEMPTS = 5
  for (let attempt = 1; attempt <= MAX_ATTEMPTS; attempt++) {
    try {
      const houseId = await housesRepository.createHouseWithOwner(name, makeJoinCode(), userId, pickColor(0))
      return loadHouse(houseId)
    } catch (error) {
      if (isUniqueViolation(error) && violatedConstraint(error) === JOIN_CODE_TAKEN) {
        continue // code collision: go round the loop with a new code
      }
      if (isUniqueViolation(error) && violatedConstraint(error) === ALREADY_IN_A_HOUSE) {
        throw new AppError(409, "You're already in a house.")
      }
      throw error // a real problem: let errorHandler deal with it
    }
  }

  throw new AppError(500, "Couldn't create a house code. Please try again.")
}

export async function getMyHouse(userId: string): Promise<PublicHouse> {
  const membership = await housesRepository.findMembershipByUserId(userId)
  if (!membership) {
    throw new AppError(404, "You're not in a house yet.")
  }
  return loadHouse(membership.houseId)
}

export async function renameMyHouse(userId: string, name: string): Promise<PublicHouse> {
  const membership = await housesRepository.findMembershipByUserId(userId)
  if (!membership) {
    throw new AppError(404, "You're not in a house yet.")
  }

  // Role-based access control: only the owner may rename.
  // 403 Forbidden = "we know who you are, but you're not allowed to do this".
  // (401 Unauthorized means "we don't know who you are": not logged in.)
  if (membership.role !== 'owner') {
    throw new AppError(403, 'Only the house owner can rename the house.')
  }

  await housesRepository.renameHouse(membership.houseId, name)
  return loadHouse(membership.houseId)
}

export async function joinHouse(userId: string, joinCode: string): Promise<PublicHouse> {
  const membership = await housesRepository.findMembershipByUserId(userId)
  if (membership) {
    throw new AppError(409, "You're already in a house.")
  }

  const houseId = await housesRepository.findHouseIdByJoinCode(joinCode)
  if (!houseId) {
    throw new AppError(404, 'No house found with that code.')
  }

  // Next color in the list. If two people join at the same instant they might
  // get the same color. That's harmless, so we don't add locking for it.
  const memberCount = await housesRepository.countMembers(houseId)

  try {
    await housesRepository.addMember(houseId, userId, pickColor(memberCount))
  } catch (error) {
    if (isUniqueViolation(error)) {
      throw new AppError(409, "You're already in a house.")
    }
    throw error
  }

  return loadHouse(houseId)
}
