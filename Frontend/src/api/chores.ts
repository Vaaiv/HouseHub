// Household chores.

import { chores, copy, makeId } from '../mockData'
import type { Chore } from '../types'

export async function getChores(houseId: string): Promise<Chore[]> {
  const houseChores = chores.filter((c) => c.houseId === houseId)
  return copy(houseChores)
}

export type NewChore = {
  houseId: string
  title: string
  assignedTo: string
  dayOfWeek: number
}

export async function addChore(input: NewChore): Promise<Chore> {
  if (input.title.trim().length === 0) {
    throw new Error('Please name the chore.')
  }

  const newChore: Chore = {
    id: makeId('c'),
    houseId: input.houseId,
    title: input.title.trim(),
    assignedTo: input.assignedTo,
    dayOfWeek: input.dayOfWeek,
    done: false,
  }
  chores.push(newChore)

  return copy(newChore)
}

export async function setChoreDone(choreId: string, done: boolean): Promise<Chore> {
  const chore = findChore(choreId)
  chore.done = done
  return copy(chore)
}

export async function assignChore(choreId: string, memberId: string): Promise<Chore> {
  const chore = findChore(choreId)
  chore.assignedTo = memberId
  return copy(chore)
}

// Weekly rotation: every chore moves to the next member in the list,
// and the last member wraps around to the first. All chores reset to not done.
export async function rotateChores(houseId: string, memberIds: string[]): Promise<Chore[]> {
  for (const chore of chores) {
    if (chore.houseId !== houseId) {
      continue
    }

    const currentPosition = memberIds.indexOf(chore.assignedTo)
    const nextPosition = (currentPosition + 1) % memberIds.length
    chore.assignedTo = memberIds[nextPosition]
    chore.done = false
  }

  return getChores(houseId)
}

function findChore(choreId: string): Chore {
  const chore = chores.find((c) => c.id === choreId)
  if (!chore) {
    throw new Error('Chore not found.')
  }
  return chore
}
