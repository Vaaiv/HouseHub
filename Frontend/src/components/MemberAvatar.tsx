import { Avatar, AvatarBadge, AvatarFallback } from '@/components/ui/avatar'
import type { Member } from '@/types'

type MemberAvatarProps = {
  member: Member
  size?: 'sm' | 'default' | 'lg'
  isStillAdding?: boolean // shows a small orange dot ("still adding items")
}

// A soft colored circle with the member's first initial.
// Built on shadcn's Avatar.
export function MemberAvatar({ member, size = 'default', isStillAdding = false }: MemberAvatarProps) {
  const initial = member.name.charAt(0).toUpperCase()

  return (
    <Avatar size={size} title={member.name}>
      <AvatarFallback className={'font-semibold ' + member.color}>{initial}</AvatarFallback>
      {isStillAdding && <AvatarBadge className="animate-pulse bg-brand-500" title={member.name + ' is still adding'} />}
    </Avatar>
  )
}
