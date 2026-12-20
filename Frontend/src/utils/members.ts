import type { Member } from '../types'

// Finds a member by id. Returns undefined if they are not in the list.
export function findMember(members: Member[], memberId: string): Member | undefined {
  return members.find((member) => member.id === memberId)
}

// The member's name, or "Someone" if we can't find them.
export function getMemberName(members: Member[], memberId: string): string {
  const member = findMember(members, memberId)
  if (!member) {
    return 'Someone'
  }
  return member.name
}
