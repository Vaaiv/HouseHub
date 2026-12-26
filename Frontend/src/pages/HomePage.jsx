import { useState } from 'react'
import { useNavigate } from 'react-router'

function HomePage({ setUserName }) {
  const [nameInput, setNameInput] = useState('')
  const navigate = useNavigate()

  function handleSubmit(event) {
    // Stop the browser from reloading the page when the form is sent.
    event.preventDefault()

    const name = nameInput.trim()
    if (name === '') {
      return
    }

    setUserName(name)
    navigate('/cart')
  }

  return (
    <main className="mx-auto max-w-md p-6 text-center">
      <h1 className="text-4xl font-bold text-green-700">CartPool</h1>
      <p className="mt-2 text-gray-600">
        Share one Walmart order with your roommates and split the bill.
      </p>

      <form onSubmit={handleSubmit} className="mt-8">
        <label htmlFor="name" className="block text-left font-medium">
          Your name
        </label>
        <input
          id="name"
          value={nameInput}
          onChange={(event) => setNameInput(event.target.value)}
          className="mt-1 w-full rounded border border-gray-300 p-2"
        />
        <button
          type="submit"
          className="mt-4 w-full rounded bg-green-700 p-2 font-medium text-white"
        >
          Start order
        </button>
      </form>
    </main>
  )
}

export default HomePage
