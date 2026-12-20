import { Plus } from 'lucide-react'
import { useEffect, useState } from 'react'
import type { FormEvent } from 'react'
import { addExpense, getExpenses } from '@/api/expenses'
import { BalanceCard } from '@/components/BalanceCard'
import { ErrorMessage, FormField } from '@/components/FormField'
import { MemberAvatar } from '@/components/MemberAvatar'
import { PageHeader } from '@/components/PageHeader'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Label } from '@/components/ui/label'
import { NativeSelect, NativeSelectOption } from '@/components/ui/native-select'
import { useCurrentHouse } from '@/context/useAuth'
import type { Expense, Member } from '@/types'
import { getBalances } from '@/utils/balances'
import { formatDate } from '@/utils/dates'
import { getErrorMessage } from '@/utils/errors'
import { findMember, getMemberName } from '@/utils/members'
import { formatMoney } from '@/utils/money'

function Expenses() {
  const { user, house } = useCurrentHouse()

  const [expenses, setExpenses] = useState<Expense[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [showForm, setShowForm] = useState(false)

  useEffect(() => {
    async function loadExpenses() {
      setExpenses(await getExpenses(house.id))
      setIsLoading(false)
    }
    loadExpenses()
  }, [house.id])

  function handleAdded(newExpense: Expense) {
    // Newest first, so put it at the start of the list.
    setExpenses([newExpense, ...expenses])
    setShowForm(false)
  }

  if (isLoading) {
    return <p className="py-10 text-center text-sm text-muted-foreground">Loading…</p>
  }

  const balances = getBalances(expenses, user.id)

  return (
    <div className="space-y-8">
      <PageHeader title="Expenses" description="Shared costs, and who owes whom.">
        {!showForm && (
          <Button onClick={() => setShowForm(true)}>
            <Plus /> Add expense
          </Button>
        )}
      </PageHeader>

      {/* Big screens: history on the left, balances (and the form) on the right */}
      <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_360px]">
        <div className="space-y-6 lg:order-2">
          {showForm && (
            <AddExpenseForm
              houseId={house.id}
              members={house.members}
              myId={user.id}
              onAdded={handleAdded}
              onCancel={() => setShowForm(false)}
            />
          )}

          <Card>
            <CardHeader>
              <CardTitle>Your balances</CardTitle>
              <CardDescription>Green means they owe you</CardDescription>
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

        <Card className="self-start lg:order-1">
          <CardHeader>
            <CardTitle>History</CardTitle>
            <CardDescription>{expenses.length} expenses</CardDescription>
          </CardHeader>
          <CardContent>
            {expenses.length === 0 ? (
              <p className="py-2 text-sm text-muted-foreground">No expenses yet. Add the first one.</p>
            ) : (
              <div className="divide-y">
                {expenses.map((expense) => (
                  <ExpenseRow key={expense.id} expense={expense} members={house.members} myId={user.id} />
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  )
}

type ExpenseRowProps = {
  expense: Expense
  members: Member[]
  myId: string
}

// One expense in the history list.
function ExpenseRow({ expense, members, myId }: ExpenseRowProps) {
  const payer = findMember(members, expense.paidBy)
  const iPaid = expense.paidBy === myId
  const mySplit = expense.splits.find((split) => split.memberId === myId)

  // A short line about what this expense means for me.
  let myLine: string
  let myLineColor = 'text-muted-foreground'
  if (iPaid) {
    const lent = expense.amount - (mySplit ? mySplit.amount : 0)
    myLine = 'you lent ' + formatMoney(lent)
    myLineColor = 'text-success-600'
  } else if (mySplit) {
    myLine = 'you owe ' + formatMoney(mySplit.amount)
  } else {
    myLine = 'not involved'
  }

  return (
    <div className="flex items-center gap-3 py-3">
      {payer && <MemberAvatar member={payer} />}
      <div className="min-w-0 flex-1">
        <p className="truncate text-sm font-medium">{expense.description}</p>
        <p className="text-xs text-muted-foreground">
          {formatDate(expense.date)} · {iPaid ? 'You' : getMemberName(members, expense.paidBy)} paid · split{' '}
          {expense.splits.length} ways
        </p>
      </div>
      <div className="text-right">
        <p className="text-sm font-semibold tabular-nums">{formatMoney(expense.amount)}</p>
        <p className={'text-xs ' + myLineColor}>{myLine}</p>
      </div>
    </div>
  )
}

type AddExpenseFormProps = {
  houseId: string
  members: Member[]
  myId: string
  onAdded: (expense: Expense) => void
  onCancel: () => void
}

function AddExpenseForm({ houseId, members, myId, onAdded, onCancel }: AddExpenseFormProps) {
  const [description, setDescription] = useState('')
  const [amount, setAmount] = useState('') // text from the box, turned into a number on submit
  const [paidBy, setPaidBy] = useState(myId)
  // Everyone is selected by default.
  const [splitBetween, setSplitBetween] = useState<string[]>(members.map((m) => m.id))
  const [error, setError] = useState('')

  function toggleMember(memberId: string) {
    if (splitBetween.includes(memberId)) {
      setSplitBetween(splitBetween.filter((id) => id !== memberId))
    } else {
      setSplitBetween([...splitBetween, memberId])
    }
  }

  async function handleSubmit(event: FormEvent) {
    event.preventDefault()
    setError('')

    try {
      const newExpense = await addExpense({
        houseId: houseId,
        description: description,
        amount: Number(amount),
        paidBy: paidBy,
        splitBetween: splitBetween,
      })
      onAdded(newExpense)
    } catch (err) {
      setError(getErrorMessage(err))
    }
  }

  // Show each person's share as you fill in the form.
  const amountNumber = Number(amount)
  let eachPays = 0
  if (amountNumber > 0 && splitBetween.length > 0) {
    eachPays = amountNumber / splitBetween.length
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>New expense</CardTitle>
        <CardDescription>Split equally between the people you pick.</CardDescription>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit} className="grid gap-4">
          <FormField label="What was it for?" value={description} onChange={setDescription} placeholder="Electricity bill" />
          <FormField label="Amount ($)" type="number" value={amount} onChange={setAmount} placeholder="0.00" />

          <div className="grid gap-2">
            <Label htmlFor="paid-by">Paid by</Label>
            <NativeSelect id="paid-by" className="w-full" value={paidBy} onChange={(event) => setPaidBy(event.target.value)}>
              {members.map((member) => (
                <NativeSelectOption key={member.id} value={member.id}>
                  {member.id === myId ? 'You' : member.name}
                </NativeSelectOption>
              ))}
            </NativeSelect>
          </div>

          <div className="grid gap-2">
            <Label>Split between</Label>
            <div className="flex flex-wrap gap-2">
              {members.map((member) => {
                const isSelected = splitBetween.includes(member.id)
                return (
                  <button
                    key={member.id}
                    type="button"
                    onClick={() => toggleMember(member.id)}
                    className={
                      'flex items-center gap-2 rounded-full border py-1 pl-1 pr-3 text-sm transition-colors ' +
                      (isSelected
                        ? 'border-foreground bg-foreground text-background'
                        : 'border-border text-muted-foreground hover:bg-muted')
                    }
                  >
                    <MemberAvatar member={member} size="sm" />
                    {member.id === myId ? 'You' : member.name}
                  </button>
                )
              })}
            </div>
            {eachPays > 0 && <p className="text-xs text-muted-foreground">{formatMoney(eachPays)} each</p>}
          </div>

          <ErrorMessage message={error} />

          <div className="flex gap-2">
            <Button type="submit">Add expense</Button>
            <Button type="button" variant="ghost" onClick={onCancel}>
              Cancel
            </Button>
          </div>
        </form>
      </CardContent>
    </Card>
  )
}

export default Expenses
