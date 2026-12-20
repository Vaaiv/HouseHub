import { useId } from 'react'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'

type FormFieldProps = {
  label: string
  value: string
  onChange: (newValue: string) => void
  type?: 'text' | 'email' | 'password' | 'number'
  placeholder?: string
}

// A label and a text box together.
// "Controlled input": the page keeps the value in state, and this only shows it.
export function FormField({ label, value, onChange, type = 'text', placeholder }: FormFieldProps) {
  // useId makes a unique id, so clicking the label focuses the right box.
  const id = useId()

  return (
    <div className="grid gap-2">
      <Label htmlFor={id}>{label}</Label>
      <Input
        id={id}
        type={type}
        value={value}
        placeholder={placeholder}
        onChange={(event) => onChange(event.target.value)}
        className="h-9"
      />
    </div>
  )
}

type ErrorMessageProps = {
  message: string
}

// A red message under a form. Shows nothing when there is no error.
export function ErrorMessage({ message }: ErrorMessageProps) {
  if (message === '') {
    return null
  }
  return <p className="rounded-lg bg-destructive/10 px-3 py-2 text-sm text-destructive">{message}</p>
}
