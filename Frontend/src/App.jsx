import { useState } from 'react'
import { Routes, Route } from 'react-router'
import HomePage from './pages/HomePage.jsx'
import CartPage from './pages/CartPage.jsx'
import BillPage from './pages/BillPage.jsx'

function App() {
  // The name lives here because more than one page needs it.
  const [userName, setUserName] = useState('')

  return (
    <Routes>
      <Route path="/" element={<HomePage setUserName={setUserName} />} />
      <Route path="/cart" element={<CartPage userName={userName} />} />
      <Route path="/bill" element={<BillPage />} />
    </Routes>
  )
}

export default App
