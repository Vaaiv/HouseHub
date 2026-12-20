import { Search, ShoppingCart, Truck } from 'lucide-react'
import { useEffect, useState } from 'react'
import {
  addItem,
  changeQuantity,
  getCurrentOrder,
  markDelivered,
  placeOrder,
  searchProducts,
  setStillAdding,
  startOrder,
} from '@/api/orders'
import { BillSplit } from '@/components/BillSplit'
import { ErrorMessage } from '@/components/FormField'
import { ItemRow } from '@/components/ItemRow'
import { MemberAvatar } from '@/components/MemberAvatar'
import { PageHeader } from '@/components/PageHeader'
import { ProductCard } from '@/components/ProductCard'
import { ProgressBar } from '@/components/ProgressBar'
import { AvatarGroup } from '@/components/ui/avatar'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Switch } from '@/components/ui/switch'
import { useCurrentHouse } from '@/context/useAuth'
import type { Order, OrderStatus, Product } from '@/types'
import { getErrorMessage } from '@/utils/errors'
import { findMember, getMemberName } from '@/utils/members'
import { formatMoney, roundMoney } from '@/utils/money'
import { DELIVERY_MINIMUM, getOrderSubtotal, groupItemsByMember } from '@/utils/orderMath'

// Named OrderPage (not Order) so it doesn't clash with the Order type.
function OrderPage() {
  const { user, house } = useCurrentHouse()

  const [order, setOrder] = useState<Order | null>(null)
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState('')

  // Load the house's current order when the page opens.
  useEffect(() => {
    async function loadOrder() {
      const loadedOrder = await getCurrentOrder(house.id)
      setOrder(loadedOrder)
      setIsLoading(false)
    }
    loadOrder()
  }, [house.id])

  // Every button on this page calls the API, which sends back the updated order.
  // This one helper saves the new order, or shows the error.
  async function runAction(action: () => Promise<Order>) {
    setError('')
    try {
      const updatedOrder = await action()
      setOrder(updatedOrder)
    } catch (err) {
      setError(getErrorMessage(err))
    }
  }

  function handleStartOrder() {
    runAction(() => startOrder(house.id, user.id))
  }

  if (isLoading) {
    return <p className="py-10 text-center text-sm text-muted-foreground">Loading…</p>
  }

  // No order yet.
  if (!order) {
    return (
      <div className="space-y-8">
        <PageHeader title="Group order" description={'Walmart · ' + house.name} />
        <StartOrderCard onStart={handleStartOrder} />
      </div>
    )
  }

  const starterName = order.startedBy === user.id ? 'you' : getMemberName(house.members, order.startedBy)
  const header = (
    <PageHeader title="Group order" description={'Walmart · started by ' + starterName}>
      <StatusSteps status={order.status} />
    </PageHeader>
  )

  // Placed or delivered: no more adding. Show the status, then the bill split once delivered.
  if (order.status !== 'open') {
    const subtotal = getOrderSubtotal(order.items)
    const total = roundMoney(subtotal + order.tax)

    return (
      <div className="space-y-8">
        {header}

        <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_360px]">
          <div className="space-y-6">
            {order.status === 'placed' ? (
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Truck className="size-4" /> On its way
                  </CardTitle>
                  <CardDescription>
                    Paid with {starterName === 'you' ? 'your' : starterName + "'s"} card: {formatMoney(subtotal)} +{' '}
                    {formatMoney(order.tax)} tax = {formatMoney(total)}
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  {/* MOCK: Walmart would tell us this. */}
                  <Button variant="outline" onClick={() => runAction(() => markDelivered(order.id))}>
                    Mark as delivered (demo)
                  </Button>
                </CardContent>
              </Card>
            ) : (
              <>
                <BillSplit order={order} members={house.members} myId={user.id} />
                <StartOrderCard onStart={handleStartOrder} />
              </>
            )}
            <ErrorMessage message={error} />
          </div>

          <aside>
            <CartList order={order} myId={user.id} onChangeQuantity={() => {}} />
          </aside>
        </div>
      </div>
    )
  }

  // Open: the store view where everyone adds items.
  return (
    // pb-48 leaves room for the order bar fixed at the bottom on phones.
    <div className="space-y-8 pb-48 lg:pb-0">
      {header}

      <WhosInBar
        order={order}
        myId={user.id}
        onToggleStillAdding={(isAdding) => runAction(() => setStillAdding(order.id, user.id, isAdding))}
      />

      <ErrorMessage message={error} />

      {/* Two columns on big screens: products on the left, cart on the right */}
      <div className="grid gap-10 lg:grid-cols-[minmax(0,1fr)_360px]">
        <ProductBrowser
          order={order}
          myId={user.id}
          onAdd={(product) => runAction(() => addItem(order.id, user.id, product))}
        />

        <aside>
          {/* lg:sticky keeps the cart in view while you scroll the products */}
          <div className="space-y-4 lg:sticky lg:top-20">
            <Card className="hidden lg:flex">
              <CardContent>
                <OrderSummary
                  order={order}
                  myId={user.id}
                  onPlace={() => runAction(() => placeOrder(order.id, user.id))}
                />
              </CardContent>
            </Card>
            <div className="lg:max-h-[calc(100vh-20rem)] lg:overflow-y-auto">
              <CartList
                order={order}
                myId={user.id}
                onChangeQuantity={(itemId, quantity) => runAction(() => changeQuantity(order.id, itemId, quantity))}
              />
            </div>
          </div>
        </aside>
      </div>

      {/* Phones and tablets: the summary is a bar fixed above the tab bar */}
      <div className="fixed inset-x-0 bottom-16 z-20 border-t bg-background/95 px-4 py-3 backdrop-blur md:bottom-0 md:left-20 lg:hidden">
        <OrderSummary order={order} myId={user.id} onPlace={() => runAction(() => placeOrder(order.id, user.id))} />
      </div>
    </div>
  )
}

type StartOrderCardProps = {
  onStart: () => void
}

function StartOrderCard({ onStart }: StartOrderCardProps) {
  return (
    <Card>
      <CardContent className="flex flex-col items-center py-10 text-center">
        <span className="flex size-12 items-center justify-center rounded-full bg-muted">
          <ShoppingCart className="size-5" />
        </span>
        <p className="mt-4 font-semibold">Start a new group order</p>
        <p className="mt-1 max-w-sm text-sm text-muted-foreground">
          Everyone adds what they need. Together you hit {formatMoney(DELIVERY_MINIMUM)} for free delivery. You'll be the
          one who places it.
        </p>
        <Button className="mt-5" onClick={onStart}>
          Start order
        </Button>
      </CardContent>
    </Card>
  )
}

type StatusStepsProps = {
  status: OrderStatus
}

// Three small steps: Adding items, Placed, Delivered. The current one is dark.
function StatusSteps({ status }: StatusStepsProps) {
  const steps: { status: OrderStatus; label: string }[] = [
    { status: 'open', label: 'Adding items' },
    { status: 'placed', label: 'Placed' },
    { status: 'delivered', label: 'Delivered' },
  ]

  return (
    <div className="flex items-center gap-1.5">
      {steps.map((step) => (
        <Badge key={step.status} variant={step.status === status ? 'default' : 'outline'}>
          {step.label}
        </Badge>
      ))}
    </div>
  )
}

type WhosInBarProps = {
  order: Order
  myId: string
  onToggleStillAdding: (isAdding: boolean) => void
}

// A thin bordered bar: delivery info, who's in, and the "still adding" switch.
function WhosInBar({ order, myId, onToggleStillAdding }: WhosInBarProps) {
  const { house } = useCurrentHouse()
  const iAmStillAdding = order.stillAdding.includes(myId)

  return (
    <div className="flex flex-col gap-4 rounded-xl border p-4 sm:flex-row sm:items-center sm:justify-between">
      <div className="flex items-center gap-4">
        <AvatarGroup>
          {house.members.map((member) => (
            <MemberAvatar key={member.id} member={member} isStillAdding={order.stillAdding.includes(member.id)} />
          ))}
        </AvatarGroup>
        <div>
          <p className="text-sm font-medium">$0 delivery over {formatMoney(DELIVERY_MINIMUM)}</p>
          <p className="text-xs text-muted-foreground">An orange dot means that roommate is still adding.</p>
        </div>
      </div>

      <div className="flex items-center gap-3">
        <Label htmlFor="still-adding">Wait, I'm still adding</Label>
        <Switch
          id="still-adding"
          checked={iAmStillAdding}
          onCheckedChange={onToggleStillAdding}
          className="data-checked:bg-brand-500"
        />
      </div>
    </div>
  )
}

type ProductBrowserProps = {
  order: Order
  myId: string
  onAdd: (product: Product) => void
}

// The "store": search box, featured row, and every product grouped by category.
function ProductBrowser({ order, myId, onAdd }: ProductBrowserProps) {
  const [query, setQuery] = useState('')
  const [products, setProducts] = useState<Product[]>([])

  // Search again every time the text in the box changes.
  // An empty search returns every product.
  useEffect(() => {
    // If you type fast, older searches can finish after newer ones.
    // isCurrent makes sure only the latest search updates the list.
    let isCurrent = true

    async function runSearch() {
      const found = await searchProducts(query)
      if (isCurrent) {
        setProducts(found)
      }
    }
    runSearch()

    // React runs this "cleanup" before the next search starts.
    return () => {
      isCurrent = false
    }
  }, [query])

  // How many of this product I already have in the cart (shown on the + button).
  function getMyQuantity(productId: string): number {
    let quantity = 0
    for (const item of order.items) {
      if (item.memberId === myId && item.product.id === productId) {
        quantity += item.quantity
      }
    }
    return quantity
  }

  function renderGrid(list: Product[]) {
    return (
      <div className="grid grid-cols-2 gap-x-4 gap-y-6 sm:grid-cols-3 xl:grid-cols-4">
        {list.map((product) => (
          <ProductCard
            key={product.id}
            product={product}
            quantityInMyCart={getMyQuantity(product.id)}
            onAdd={() => onAdd(product)}
          />
        ))}
      </div>
    )
  }

  // The category names, in the order they first appear.
  const categories: string[] = []
  for (const product of products) {
    if (!categories.includes(product.category)) {
      categories.push(product.category)
    }
  }

  const isSearching = query.trim() !== ''
  const featured = products.slice(0, 8)

  return (
    <div className="min-w-0 space-y-10">
      {/* Search box */}
      <div className="relative">
        <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
        <Input
          type="search"
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          placeholder="Search Walmart"
          className="h-10 pl-9"
        />
      </div>

      {isSearching ? (
        <section>
          <h2 className="mb-4 text-lg font-semibold tracking-tight">Results for "{query}"</h2>
          {products.length === 0 ? (
            <p className="text-sm text-muted-foreground">No products match. Try "milk" or "soap".</p>
          ) : (
            renderGrid(products)
          )}
        </section>
      ) : (
        <>
          {/* Category shortcuts: each one jumps down to its section */}
          <div className="-mt-4 flex gap-2 overflow-x-auto pb-1">
            {categories.map((category) => (
              <Button key={category} variant="outline" size="sm" className="shrink-0 rounded-full" asChild>
                <a href={'#' + toSectionId(category)}>{category}</a>
              </Button>
            ))}
          </div>

          {/* Featured: one row you scroll sideways */}
          <section>
            <h2 className="mb-4 text-lg font-semibold tracking-tight">Featured</h2>
            <div className="-mx-4 flex snap-x gap-4 overflow-x-auto px-4 pb-2">
              {featured.map((product) => (
                <div key={product.id} className="w-36 shrink-0 snap-start sm:w-40">
                  <ProductCard
                    product={product}
                    quantityInMyCart={getMyQuantity(product.id)}
                    onAdd={() => onAdd(product)}
                  />
                </div>
              ))}
            </div>
          </section>

          {/* Every category as its own section */}
          {categories.map((category) => (
            // scroll-mt-20 stops the sticky header from covering the title after a jump
            <section key={category} id={toSectionId(category)} className="scroll-mt-20">
              <h2 className="mb-4 text-lg font-semibold tracking-tight">{category}</h2>
              {renderGrid(products.filter((product) => product.category === category))}
            </section>
          ))}
        </>
      )}
    </div>
  )
}

// "Dairy & Eggs" becomes "dairy-eggs", so it can be used in a link like #dairy-eggs.
function toSectionId(category: string): string {
  return category
    .toLowerCase()
    .replace(/[^a-z]+/g, '-')
    .replace(/^-|-$/g, '')
}

type CartListProps = {
  order: Order
  myId: string
  onChangeQuantity: (itemId: string, newQuantity: number) => void
}

// The cart, grouped by who added what, with each person's subtotal.
function CartList({ order, myId, onChangeQuantity }: CartListProps) {
  const { house } = useCurrentHouse()

  // Put me first, then everyone else in house order.
  const otherIds = house.members.filter((m) => m.id !== myId).map((m) => m.id)
  const memberOrder = [myId, ...otherIds]
  const groups = groupItemsByMember(order.items, memberOrder)

  const canEdit = order.status === 'open'

  return (
    <Card>
      <CardHeader>
        <CardTitle>Group cart</CardTitle>
        <CardDescription>Grouped by who added what</CardDescription>
      </CardHeader>
      <CardContent>
        {groups.length === 0 ? (
          <p className="py-4 text-center text-sm text-muted-foreground">The cart is empty. Add the first item.</p>
        ) : (
          <div className="divide-y">
            {groups.map((group) => {
              const member = findMember(house.members, group.memberId)
              if (!member) {
                return null
              }
              const isMe = group.memberId === myId
              const isStillAdding = order.stillAdding.includes(group.memberId)

              return (
                <div key={group.memberId} className="py-3 first:pt-0 last:pb-0">
                  <div className="flex items-center gap-2.5">
                    <MemberAvatar member={member} size="sm" isStillAdding={isStillAdding} />
                    <p className="flex-1 text-sm font-medium">
                      {isMe ? 'You' : member.name}
                      {isStillAdding && (
                        <Badge variant="outline" className="ml-2 border-brand-200 text-brand-700">
                          still adding
                        </Badge>
                      )}
                    </p>
                    <p className="text-sm font-semibold tabular-nums">{formatMoney(group.subtotal)}</p>
                  </div>

                  <div>
                    {group.items.map((item) => (
                      <ItemRow
                        key={item.id}
                        item={item}
                        canEdit={canEdit && isMe}
                        onChangeQuantity={(newQuantity) => onChangeQuantity(item.id, newQuantity)}
                      />
                    ))}
                  </div>
                </div>
              )
            })}
          </div>
        )}
      </CardContent>
    </Card>
  )
}

type OrderSummaryProps = {
  order: Order
  myId: string
  onPlace: () => void
}

// Total, progress to $35, and the "Order now" button.
// Shown in the right column on big screens, and as a bottom bar on phones.
function OrderSummary({ order, myId, onPlace }: OrderSummaryProps) {
  const { house } = useCurrentHouse()

  const subtotal = getOrderSubtotal(order.items)
  const amountLeft = roundMoney(DELIVERY_MINIMUM - subtotal)
  const reachedMinimum = subtotal >= DELIVERY_MINIMUM
  const iStartedIt = order.startedBy === myId

  // The button only works if both rules pass.
  const canPlace = reachedMinimum && iStartedIt

  // Explain why the button is (or isn't) ready.
  let hint: string
  if (!reachedMinimum) {
    hint = formatMoney(amountLeft) + ' to go for free delivery'
  } else if (!iStartedIt) {
    hint = 'Only ' + getMemberName(house.members, order.startedBy) + ' can place this order'
  } else if (order.stillAdding.length > 0) {
    const names = order.stillAdding.map((id) => (id === myId ? 'You' : getMemberName(house.members, id)))
    hint = names.join(', ') + ' still adding. Maybe wait?'
  } else {
    hint = 'Free delivery unlocked'
  }

  return (
    <div className="w-full space-y-3">
      <div className="flex items-baseline justify-between gap-2">
        <p className="text-2xl font-semibold tracking-tight tabular-nums">
          {formatMoney(subtotal)}
          <span className="text-sm font-normal text-muted-foreground"> / {formatMoney(DELIVERY_MINIMUM)}</span>
        </p>
        <p className="text-right text-xs text-muted-foreground">{hint}</p>
      </div>
      <ProgressBar value={subtotal} goal={DELIVERY_MINIMUM} />
      <Button variant="brand" size="lg" className="w-full" disabled={!canPlace} onClick={onPlace}>
        Order now
      </Button>
    </div>
  )
}

export default OrderPage
