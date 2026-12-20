import { Check } from 'lucide-react'
import { NativeSelect, NativeSelectOption } from '@/components/ui/native-select'
import type { Chore, Member } from '@/types'
import { DAY_NAMES } from '@/utils/dates'
import { MemberAvatar } from './MemberAvatar'

type ChoreCardProps = {
  chore: Chore
  assignee: Member | undefined
  onToggleDone: () => void
  // Only passed on the Chores page, where you can reassign chores.
  members?: Member[]
  onAssign?: (memberId: string) => void
}

// One chore: a round checkbox, the title, the day, and who does it.
export function ChoreCard({ chore, assignee, onToggleDone, members, onAssign }: ChoreCardProps) {
  const checkboxClasses = chore.done
    ? 'border-success-500 bg-success-500 text-white'
    : 'border-input text-transparent hover:border-success-500'

  const titleClasses = chore.done ? 'text-muted-foreground line-through' : ''

  return (
    <div className="flex items-center gap-3 py-2.5">
      <button
        type="button"
        onClick={onToggleDone}
        className={'flex size-6 shrink-0 items-center justify-center rounded-full border-2 transition-colors ' + checkboxClasses}
        aria-label={chore.done ? 'Mark as not done' : 'Mark as done'}
      >
        <Check className="size-3.5" strokeWidth={3} />
      </button>

      <div className="min-w-0 flex-1">
        <p className={'truncate text-sm font-medium ' + titleClasses}>{chore.title}</p>
        <p className="text-xs text-muted-foreground">{DAY_NAMES[chore.dayOfWeek]}</p>
      </div>

      {members && onAssign ? (
        <NativeSelect
          size="sm"
          value={chore.assignedTo}
          onChange={(event) => onAssign(event.target.value)}
          aria-label="Assigned to"
        >
          {members.map((member) => (
            <NativeSelectOption key={member.id} value={member.id}>
              {member.name}
            </NativeSelectOption>
          ))}
        </NativeSelect>
      ) : (
        assignee && <MemberAvatar member={assignee} size="sm" />
      )}
    </div>
  )
}
