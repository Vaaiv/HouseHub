import { ArrowRight, Copy, Truck } from 'lucide-react'
import { useEffect, useState } from 'react'
import { Link } from 'react-router'
import { getChores, setChoreDone } from '@/api/chores'
import { getExpenses } from '@/api/expenses'
import { getCurrentOrder } from '@/api/orders'
import { BalanceCard } from '@/components/BalanceCard'
import { ChoreCard } from '@/components/ChoreCard'
import { MemberAvatar } from '@/components/MemberAvatar'
import { PageHeader } from '@/components/PageHeader'
import { ProgressBar } from '@/components/ProgressBar'
import { AvatarGroup } from '@/components/ui/avatar'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card, CardAction, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { useCurrentHouse } from '@/context/useAuth'
import type { Chore, Expense, Order } from '@/types'
import { getBalances } from '@/utils/balances'
import { DAY_NAMES } from '@/utils/dates'
import { findMember } from '@/utils/members'
import { formatMoney, roundMoney } from '@/utils/money'
import { DELIVERY_MINIMUM, getMembersWithItems, getOrderSubtotal } from '@/utils/orderMath'

function Dashboard() {
  const { user, house } = useCurrentHouse()

  const [order, setOrder] = useState<Order | null>(null)
  const [expenses, setExpenses] = useState<Expense[]>([])
  const [chores, setChores] = useState<Chore[]>([])
  const [isLoading, setIsLoading] = useState(true)

  // Load everything the dashboard needs when the page opens.
  useEffect(() => {
    async function loadData() {
      const loadedOrder = await getCurrentOrder(house.id)
      const loadedExpenses = await getExpenses(house.id)
      const loadedChores = await getChores(house.id)

      setOrder(loadedOrder)
      setExpenses(loadedExpenses)
      setChores(loadedChores)
      setIsLoading(false)
    }

    loadData()
  }, [house.id])

  async function handleToggleChore(chore: Chore) {
    const updatedChore = await setChoreDone(chore.id, !chore.done)
    // Replace the old chore with the updated one, keep the rest.
    setChores(chores.map((c) => (c.id === updatedChore.id ? updatedChore : c)))
  }

  function copyInviteCode() {
    navigator.clipboard.writeText(house.joinCode)
  }

  if (isLoading) {
    return <p className="py-10 text-center text-sm text-muted-foreground">Loading…</p>
  }

  const balances = getBalances(expenses, user.id)
  const today = new Date().getDay()
  const todaysChores = chores.filter((chore) => chore.dayOfWeek === today)

  return (
    <div className="space-y-8">
      <PageHeader title={'Good to see you, ' + user.name} description={house.name + ' · ' + house.members.length + ' roommates'}>
        <AvatarGroup>
          {house.members.map((member) => (
            <MemberAvatar key={member.id} member={member} />
          ))}
        </AvatarGroup>
        <Button variant="outline" size="sm" onClick={copyInviteCode} title="Copy invite code">
          <span className="font-mono">{house.joinCode}</span>
          <Copy />
        </Button>
      </PageHeader>

      {/* Big screens: 3 columns. The order and chores take 2, balances take 1. */}
      <div className="grid gap-6 lg:grid-cols-3">
        <div className="space-y-6 lg:col-span-2">
          <ActiveOrderCard order={order} />

          <Card>
            <CardHeader>
              <CardTitle>Today's chores</CardTitle>
              <CardDescription>{DAY_NAMES[today]}</CardDescription>
              <CardAction>
                <Button variant="ghost" size="sm" asChild>
                  <Link to="/chores">All chores</Link>
                </Button>
              </CardAction>
            </CardHeader>
            <CardContent>
              {todaysChores.length === 0 ? (
                <p className="py-2 text-sm text-muted-foreground">Nothing to do today.</p>
              ) : (
                <div className="divide-y">
                  {todaysChores.map((chore) => (
                    <ChoreCard
                      key={chore.id}
                      chore={chore}
                      assignee={findMember(house.members, chore.assignedTo)}
                      onToggleDone={() => handleToggleChore(chore)}
                    />
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </div>

        <Card className="self-start">
          <CardHeader>
            <CardTitle>Balances</CardTitle>
            <CardDescription>What's between you and each roommate</CardDescription>
            <CardAction>
              <Button variant="ghost" size="sm" asChild>
                <Link to="/expenses">See all</Link>
              </Button>
            </CardAction>
          </CardHeader>
          <CardContent>
            {balances.length === 0 ? (
              <p className="py-2 text-sm text-muted-foreground">You're all settled up.</p>
            ) : (
              <div className="divide-y">
                {balances.map((balance) => {
                  const member = findMember(house.members, balance.memberId)
                  if (!member) {
                    return null
                  }
                  return <BalanceCard key={balance.memberId} member={member} amount={balance.amount} />
                })}
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  )
}

type ActiveOrderCardProps = {
  order: Order | null
}

// How the group order is going.
function ActiveOrderCard({ order }: ActiveOrderCardProps) {
  const { house } = useCurrentHouse()

  // No order yet, or the last one is finished.
  if (!order || order.status === 'delivered') {
    return (
      <Card>
        <CardHeader>
          <CardTitle>No group order right now</CardTitle>
          <CardDescription>Start one and everyone can add items.</CardDescription>
          <CardAction>
            <Button size="sm" asChild>
              <Link to="/order">
                Start order <ArrowRight />
              </Link>
            </Button>
          </CardAction>
        </CardHeader>
      </Card>
    )
  }

  if (order.status === 'placed') {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Truck className="size-4" /> Order on its way
          </CardTitle>
          <CardDescription>
            Placed for {formatMoney(roundMoney(getOrderSubtotal(order.items) + order.tax))}. The bill gets split once
            it's delivered.
          </CardDescription>
        </CardHeader>
      </Card>
    )
  }

  // The order is open.
  const subtotal = getOrderSubtotal(order.items)
  const amountLeft = roundMoney(DELIVERY_MINIMUM - subtotal)
  const membersWithItems = getMembersWithItems(order.items)

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          Group order <Badge variant="secondary">Open</Badge>
        </CardTitle>
        <CardDescription>Walmart · free delivery at {formatMoney(DELIVERY_MINIMUM)}</CardDescription>
        <CardAction>
          <Button variant="brand" size="sm" asChild>
            <Link to="/order">
              Add items <ArrowRight />
            </Link>
          </Button>
        </CardAction>
      </CardHeader>

      <CardContent className="space-y-3">
        <p className="text-3xl font-semibold tracking-tight tabular-nums">
          {formatMoney(subtotal)}
          <span className="text-base font-normal text-muted-foreground"> / {formatMoney(DELIVERY_MINIMUM)}</span>
        </p>
        <ProgressBar value={subtotal} goal={DELIVERY_MINIMUM} />
        <div className="flex items-center justify-between">
          <p className="text-sm text-muted-foreground">
            {amountLeft > 0 ? formatMoney(amountLeft) + ' to go for free delivery' : 'Free delivery unlocked'}
          </p>
          <AvatarGroup>
            {membersWithItems.map((memberId) => {
              const member = findMember(house.members, memberId)
              if (!member) {
                return null
              }
              return (
                <MemberAvatar
                  key={memberId}
                  member={member}
                  size="sm"
                  isStillAdding={order.stillAdding.includes(memberId)}
                />
              )
            })}
          </AvatarGroup>
        </div>
      </CardContent>
    </Card>
  )
}

export default Dashboard
