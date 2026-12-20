import { useState } from 'react'
import type { FormEvent } from 'react'
import { Link, Navigate, useNavigate } from 'react-router'
import { AuthShell } from '@/components/AuthShell'
import { ErrorMessage, FormField } from '@/components/FormField'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { useAuth } from '@/context/useAuth'
import { getErrorMessage } from '@/utils/errors'

function Signup() {
  const { user, signup } = useAuth()
  const navigate = useNavigate()

  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)

  if (user) {
    return <Navigate to="/" replace />
  }

  async function handleSubmit(event: FormEvent) {
    event.preventDefault()
    setError('')
    setIsSubmitting(true)

    try {
      await signup(name, email, password)
      navigate('/join') // a new account has no house yet
    } catch (err) {
      setError(getErrorMessage(err))
      setIsSubmitting(false)
    }
  }

  return (
    <AuthShell title="Create your account" subtitle="Split orders, bills and chores with your roommates.">
      <Card>
        <CardContent>
          <form onSubmit={handleSubmit} className="grid gap-4">
            <FormField label="Your name" value={name} onChange={setName} placeholder="First name is fine" />
            <FormField label="Email" type="email" value={email} onChange={setEmail} placeholder="you@example.com" />
            <FormField
              label="Password"
              type="password"
              value={password}
              onChange={setPassword}
              placeholder="At least 6 characters"
            />
            <ErrorMessage message={error} />
            <Button type="submit" size="lg" disabled={isSubmitting}>
              {isSubmitting ? 'Creating account…' : 'Sign up'}
            </Button>
          </form>
        </CardContent>
      </Card>

      <p className="mt-6 text-center text-sm text-muted-foreground">
        Already have an account?{' '}
        <Link to="/login" className="font-medium text-foreground underline underline-offset-4">
          Log in
        </Link>
      </p>
    </AuthShell>
  )
}

export default Signup
