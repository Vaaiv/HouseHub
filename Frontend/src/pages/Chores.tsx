import { RotateCw } from 'lucide-react'
import { useEffect, useState } from 'react'
import type { FormEvent } from 'react'
import { addChore, assignChore, getChores, rotateChores, setChoreDone } from '@/api/chores'
import { ChoreCard } from '@/components/ChoreCard'
import { ErrorMessage, FormField } from '@/components/FormField'
import { PageHeader } from '@/components/PageHeader'
import { Button } from '@/components/ui/button'
import { Card, CardAction, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Label } from '@/components/ui/label'
import { NativeSelect, NativeSelectOption } from '@/components/ui/native-select'
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { useCurrentHouse } from '@/context/useAuth'
import type { Chore, Member } from '@/types'
import { DAY_NAMES } from '@/utils/dates'
import { getErrorMessage } from '@/utils/errors'
import { findMember } from '@/utils/members'

function Chores() {
  const { user, house } = useCurrentHouse()

  const [chores, setChores] = useState<Chore[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [showOnlyMine, setShowOnlyMine] = useState(false)

  useEffect(() => {
    async function loadChores() {
      setChores(await getChores(house.id))
      setIsLoading(false)
    }
    loadChores()
  }, [house.id])

  // Swap one updated chore into the list.
  function replaceChore(updatedChore: Chore) {
    setChores(chores.map((c) => (c.id === updatedChore.id ? updatedChore : c)))
  }

  async function handleToggleDone(chore: Chore) {
    replaceChore(await setChoreDone(chore.id, !chore.done))
  }

  async function handleAssign(chore: Chore, memberId: string) {
    replaceChore(await assignChore(chore.id, memberId))
  }

  async function handleRotate() {
    const memberIds = house.members.map((m) => m.id)
    setChores(await rotateChores(house.id, memberIds))
  }

  function handleAdded(newChore: Chore) {
    setChores([...chores, newChore])
  }

  if (isLoading) {
    return <p className="py-10 text-center text-sm text-muted-foreground">Loading…</p>
  }

  // Sort so the list starts with today, then tomorrow, and so on.
  const today = new Date().getDay()
  function daysFromToday(chore: Chore) {
    return (chore.dayOfWeek - today + 7) % 7
  }
  const sortedChores = [...chores].sort((a, b) => daysFromToday(a) - daysFromToday(b))

  let visibleChores = sortedChores
  if (showOnlyMine) {
    visibleChores = sortedChores.filter((chore) => chore.assignedTo === user.id)
  }

  const doneCount = chores.filter((chore) => chore.done).length

  return (
    <div className="space-y-8">
      <PageHeader title="Chores" description={doneCount + ' of ' + chores.length + ' done this week'}>
        <Button variant="outline" onClick={handleRotate}>
          <RotateCw /> Next week
        </Button>
      </PageHeader>

      {/* Big screens: the list on the left, the add form on the right */}
      <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_360px]">
        <Card className="self-start">
          <CardHeader>
            <CardTitle>This week</CardTitle>
            <CardDescription>"Next week" passes each chore to the next roommate.</CardDescription>
            <CardAction>
              <Tabs value={showOnlyMine ? 'mine' : 'all'} onValueChange={(value) => setShowOnlyMine(value === 'mine')}>
                <TabsList>
                  <TabsTrigger value="all">All</TabsTrigger>
                  <TabsTrigger value="mine">Mine</TabsTrigger>
                </TabsList>
              </Tabs>
            </CardAction>
          </CardHeader>
          <CardContent>
            {visibleChores.length === 0 ? (
              <p className="py-2 text-sm text-muted-foreground">No chores here.</p>
            ) : (
              <div className="divide-y">
                {visibleChores.map((chore) => (
                  <ChoreCard
                    key={chore.id}
                    chore={chore}
                    assignee={findMember(house.members, chore.assignedTo)}
                    onToggleDone={() => handleToggleDone(chore)}
                    members={house.members}
                    onAssign={(memberId) => handleAssign(chore, memberId)}
                  />
                ))}
              </div>
            )}
          </CardContent>
        </Card>

        <div className="self-start">
          <AddChoreForm houseId={house.id} members={house.members} myId={user.id} onAdded={handleAdded} />
        </div>
      </div>
    </div>
  )
}

type AddChoreFormProps = {
  houseId: string
  members: Member[]
  myId: string
  onAdded: (chore: Chore) => void
}

function AddChoreForm({ houseId, members, myId, onAdded }: AddChoreFormProps) {
  const [title, setTitle] = useState('')
  const [assignedTo, setAssignedTo] = useState(myId)
  const [dayOfWeek, setDayOfWeek] = useState(new Date().getDay())
  const [error, setError] = useState('')

  async function handleSubmit(event: FormEvent) {
    event.preventDefault()
    setError('')

    try {
      const newChore = await addChore({ houseId, title, assignedTo, dayOfWeek })
      onAdded(newChore)
      setTitle('') // clear the box for the next one
    } catch (err) {
      setError(getErrorMessage(err))
    }
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Add a chore</CardTitle>
        <CardDescription>Pick a day and who does it.</CardDescription>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit} className="grid gap-4">
          <FormField label="Chore" value={title} onChange={setTitle} placeholder="Clean the fridge" />

          <div className="grid grid-cols-2 gap-3">
            <div className="grid gap-2">
              <Label htmlFor="chore-day">Day</Label>
              <NativeSelect
                id="chore-day"
                className="w-full"
                value={dayOfWeek}
                onChange={(event) => setDayOfWeek(Number(event.target.value))}
              >
                {DAY_NAMES.map((dayName, index) => (
                  <NativeSelectOption key={dayName} value={index}>
                    {dayName}
                  </NativeSelectOption>
                ))}
              </NativeSelect>
            </div>

            <div className="grid gap-2">
              <Label htmlFor="chore-who">Who</Label>
              <NativeSelect
                id="chore-who"
                className="w-full"
                value={assignedTo}
                onChange={(event) => setAssignedTo(event.target.value)}
              >
                {members.map((member) => (
                  <NativeSelectOption key={member.id} value={member.id}>
                    {member.id === myId ? 'You' : member.name}
                  </NativeSelectOption>
                ))}
              </NativeSelect>
            </div>
          </div>

          <ErrorMessage message={error} />
          <Button type="submit">Add chore</Button>
        </form>
      </CardContent>
    </Card>
  )
}

export default Chores
