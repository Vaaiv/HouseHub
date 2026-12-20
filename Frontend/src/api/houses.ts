// Creating and joining houses.

import { avatarColors, copy, houses, makeId, users } from '../mockData'
import type { House, Member } from '../types'

export async function getHouse(houseId: string): Promise<House | null> {
  const house = houses.find((h) => h.id === houseId)
  if (!house) {
    return null
  }
  return copy(house)
}

export async function joinHouse(userId: string, joinCode: string): Promise<House> {
  const user = users.find((u) => u.id === userId)
  if (!user) {
    throw new Error('User not found.')
  }

  const code = joinCode.trim().toUpperCase()
  if (code.length !== 6) {
    throw new Error('A house code has 6 characters.')
  }

  const house = houses.find((h) => h.joinCode === code)
  if (!house) {
    throw new Error('No house found with that code.')
  }

  const alreadyMember = house.members.some((m) => m.id === userId)
  if (!alreadyMember) {
    house.members.push(makeMember(user.id, user.name, house.members.length))
  }
  user.houseId = house.id

  return copy(house)
}

export async function createHouse(userId: string, houseName: string): Promise<House> {
  const user = users.find((u) => u.id === userId)
  if (!user) {
    throw new Error('User not found.')
  }
  if (houseName.trim().length === 0) {
    throw new Error('Please give your house a name.')
  }

  const newHouse: House = {
    id: makeId('h'),
    name: houseName.trim(),
    joinCode: makeJoinCode(),
    members: [makeMember(user.id, user.name, 0)],
  }
  houses.push(newHouse)
  user.houseId = newHouse.id

  return copy(newHouse)
}

function makeMember(userId: string, name: string, position: number): Member {
  // Pick the next color, and start over when we run out.
  const color = avatarColors[position % avatarColors.length]
  return { id: userId, name: name, color: color }
}

// Makes a random code like "K7RM2Q".
// Letters like O and I are left out because they look like 0 and 1.
function makeJoinCode(): string {
  const characters = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'
  let code = ''
  for (let i = 0; i < 6; i++) {
    const randomIndex = Math.floor(Math.random() * characters.length)
    code += characters[randomIndex]
  }
  return code
}
