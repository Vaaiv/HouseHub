import { useState } from 'react'

function SearchBar({ onSearch, isLoading }) {
  const [searchInput, setSearchInput] = useState('')

  function handleSubmit(event) {
    // Stop the browser from reloading the page when the form is sent.
    event.preventDefault()
    onSearch(searchInput)
  }

  return (
    <form onSubmit={handleSubmit} className="mt-4 flex gap-2">
      <input
        aria-label="Search products"
        placeholder="Search products, like milk"
        value={searchInput}
        onChange={(event) => setSearchInput(event.target.value)}
        className="min-w-0 flex-1 rounded border border-gray-300 p-2"
      />
      <button
        type="submit"
        disabled={isLoading}
        className="rounded bg-green-700 px-4 py-2 font-medium text-white disabled:opacity-50"
      >
        Search
      </button>
    </form>
  )
}

export default SearchBar
