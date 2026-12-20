import { useState } from 'react'
import type { FormEvent } from 'react'
import { Link, Navigate, useNavigate } from 'react-router'
import { AuthShell } from '@/components/AuthShell'
import { ErrorMessage, FormField } from '@/components/FormField'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { useAuth } from '@/context/useAuth'
import { getErrorMessage } from '@/utils/errors'

function Login() {
  const { user, login } = useAuth()
  const navigate = useNavigate()

  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)

  // Already logged in? Skip this page.
  if (user) {
    return <Navigate to="/" replace />
  }

  async function handleSubmit(event: FormEvent) {
    event.preventDefault() // stop the browser from reloading the page
    setError('')
    setIsSubmitting(true)

    try {
      await login(email, password)
      navigate('/') // RequireAuth sends you to /join if you have no house
    } catch (err) {
      setError(getErrorMessage(err))
      setIsSubmitting(false)
    }
  }

  function fillDemoAccount() {
    setEmail('alex@househub.app')
    setPassword('demo123')
  }

  return (
    <AuthShell title="Welcome back" subtitle="Log in to see what's happening at home.">
      <Card>
        <CardContent>
          <form onSubmit={handleSubmit} className="grid gap-4">
            <FormField label="Email" type="email" value={email} onChange={setEmail} placeholder="you@example.com" />
            <FormField label="Password" type="password" value={password} onChange={setPassword} />
            <ErrorMessage message={error} />
            <Button type="submit" size="lg" disabled={isSubmitting}>
              {isSubmitting ? 'Logging in…' : 'Log in'}
            </Button>
            <Button type="button" variant="outline" size="lg" onClick={fillDemoAccount}>
              Use demo account (Alex)
            </Button>
          </form>
        </CardContent>
      </Card>

      <p className="mt-6 text-center text-sm text-muted-foreground">
        New here?{' '}
        <Link to="/signup" className="font-medium text-foreground underline underline-offset-4">
          Create an account
        </Link>
      </p>
    </AuthShell>
  )
}

export default Login
