import type { Member } from '@/types'
import { formatMoney } from '@/utils/money'
import { MemberAvatar } from './MemberAvatar'

type BalanceCardProps = {
  member: Member
  amount: number // more than 0: they owe you. Less than 0: you owe them.
}

// One line like "Sam owes you $8.00" or "You owe Rahul $12.00".
export function BalanceCard({ member, amount }: BalanceCardProps) {
  const theyOweMe = amount > 0

  let message: string
  if (theyOweMe) {
    message = member.name + ' owes you'
  } else {
    message = 'You owe ' + member.name
  }

  // Green when money is coming to you. Plain text when you need to pay.
  const amountColor = theyOweMe ? 'text-success-600' : 'text-foreground'

  return (
    <div className="flex items-center gap-3 py-2.5">
      <MemberAvatar member={member} />
      <p className="flex-1 text-sm">{message}</p>
      <p className={'text-sm font-semibold tabular-nums ' + amountColor}>{formatMoney(Math.abs(amount))}</p>
    </div>
  )
}
