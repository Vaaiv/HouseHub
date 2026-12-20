import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Separator } from '@/components/ui/separator'
import type { Member, Order } from '@/types'
import { findMember, getMemberName } from '@/utils/members'
import { formatMoney, roundMoney } from '@/utils/money'
import { getOrderSubtotal } from '@/utils/orderMath'
import { splitBill } from '@/utils/splitBill'
import { MemberAvatar } from './MemberAvatar'

type BillSplitProps = {
  order: Order
  members: Member[]
  myId: string
}

// After delivery: who owes what to the person whose card paid.
export function BillSplit({ order, members, myId }: BillSplitProps) {
  const shares = splitBill(order.items, order.tax)
  const payerId = order.startedBy
  const payerName = payerId === myId ? 'you' : getMemberName(members, payerId)
  const subtotal = getOrderSubtotal(order.items)
  const total = roundMoney(subtotal + order.tax)

  return (
    <Card>
      <CardHeader>
        <CardTitle>Bill split</CardTitle>
        <CardDescription>
          Everyone pays for their own items. Tax is split equally between the {shares.length} people who ordered.
        </CardDescription>
      </CardHeader>

      <CardContent>
        <div className="space-y-1 rounded-lg bg-muted/50 p-3 text-sm">
          <div className="flex justify-between text-muted-foreground">
            <span>Items</span>
            <span className="tabular-nums">{formatMoney(subtotal)}</span>
          </div>
          <div className="flex justify-between text-muted-foreground">
            <span>Tax</span>
            <span className="tabular-nums">{formatMoney(order.tax)}</span>
          </div>
          <Separator className="my-1" />
          <div className="flex justify-between font-medium">
            <span>Total, paid by {payerName}</span>
            <span className="tabular-nums">{formatMoney(total)}</span>
          </div>
        </div>

        <div className="mt-2 divide-y">
          {shares.map((share) => {
            const member = findMember(members, share.memberId)
            if (!member) {
              return null
            }

            const isPayer = share.memberId === payerId
            const isMe = share.memberId === myId

            let message: string
            if (isPayer) {
              message = isMe ? 'Your part (you paid)' : member.name + "'s part (paid)"
            } else if (isMe) {
              message = 'You owe ' + payerName
            } else {
              message = member.name + ' owes ' + payerName
            }

            return (
              <div key={share.memberId} className="flex items-center gap-3 py-2.5">
                <MemberAvatar member={member} />
                <div className="flex-1">
                  <p className="text-sm font-medium">{message}</p>
                  <p className="text-xs text-muted-foreground">
                    {formatMoney(share.itemsTotal)} items + {formatMoney(share.taxShare)} tax
                  </p>
                </div>
                <p className={'text-sm font-semibold tabular-nums ' + (isPayer ? 'text-muted-foreground' : '')}>
                  {formatMoney(share.total)}
                </p>
              </div>
            )
          })}
        </div>

        <p className="mt-3 text-xs text-muted-foreground">Added to Expenses, so it shows in everyone's balances.</p>
      </CardContent>
    </Card>
  )
}
