import { useState } from 'react'
import type { FormEvent } from 'react'
import { Navigate, useNavigate } from 'react-router'
import { AuthShell } from '@/components/AuthShell'
import { ErrorMessage, FormField } from '@/components/FormField'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { useAuth } from '@/context/useAuth'
import { getErrorMessage } from '@/utils/errors'

// The two choices on this page.
type Mode = 'join' | 'create'

function JoinHouse() {
  const { user, house, joinHouse, createHouse, logout } = useAuth()
  const navigate = useNavigate()

  const [mode, setMode] = useState<Mode>('join')
  const [joinCode, setJoinCode] = useState('')
  const [houseName, setHouseName] = useState('')
  const [error, setError] = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)

  // Already in a house? Go to the dashboard.
  if (house) {
    return <Navigate to="/" replace />
  }

  async function handleSubmit(event: FormEvent) {
    event.preventDefault()
    setError('')
    setIsSubmitting(true)

    try {
      if (mode === 'join') {
        await joinHouse(joinCode)
      } else {
        await createHouse(houseName)
      }
      navigate('/')
    } catch (err) {
      setError(getErrorMessage(err))
      setIsSubmitting(false)
    }
  }

  // The Tabs component gives us the new value as a plain string.
  function handleTabChange(value: string) {
    if (value === 'create') {
      setMode('create')
    } else {
      setMode('join')
    }
    setError('')
  }

  const firstName = user ? user.name : ''

  return (
    <AuthShell title={'Hi ' + firstName + ', find your house'} subtitle="Join your roommates, or start a new house.">
      <Tabs value={mode} onValueChange={handleTabChange} className="mb-4">
        <TabsList className="w-full">
          <TabsTrigger value="join">Join a house</TabsTrigger>
          <TabsTrigger value="create">Create a house</TabsTrigger>
        </TabsList>
      </Tabs>

      <Card>
        <CardContent>
          <form onSubmit={handleSubmit} className="grid gap-4">
            {mode === 'join' ? (
              <div className="grid gap-2">
                <FormField
                  label="House code"
                  value={joinCode}
                  onChange={(value) => setJoinCode(value.toUpperCase().slice(0, 6))}
                  placeholder="6 characters, e.g. HUB123"
                />
                <p className="text-xs text-muted-foreground">Ask a roommate. It's on their dashboard.</p>
              </div>
            ) : (
              <FormField label="House name" value={houseName} onChange={setHouseName} placeholder="e.g. Maple Street Apt" />
            )}

            <ErrorMessage message={error} />

            <Button type="submit" size="lg" disabled={isSubmitting}>
              {mode === 'join' ? 'Join house' : 'Create house'}
            </Button>
          </form>
        </CardContent>
      </Card>

      <Button variant="link" className="mt-4 w-full text-muted-foreground" onClick={logout}>
        Log out
      </Button>
    </AuthShell>
  )
}

export default JoinHouse
