import { Navigate, Route, Routes } from 'react-router'
import { AppLayout } from './components/AppLayout'
import { RequireAuth } from './components/RequireAuth'
import Chores from './pages/Chores'
import Dashboard from './pages/Dashboard'
import Expenses from './pages/Expenses'
import JoinHouse from './pages/JoinHouse'
import Login from './pages/Login'
import Order from './pages/Order'
import Signup from './pages/Signup'

// Which page shows for which URL.
function App() {
  return (
    <Routes>
      {/* Anyone can see these */}
      <Route path="/login" element={<Login />} />
      <Route path="/signup" element={<Signup />} />

      {/* Logged in, but no house needed yet */}
      <Route
        path="/join"
        element={
          <RequireAuth needsHouse={false}>
            <JoinHouse />
          </RequireAuth>
        }
      />

      {/* Logged in AND in a house. These share the Navbar through AppLayout. */}
      <Route
        element={
          <RequireAuth needsHouse={true}>
            <AppLayout />
          </RequireAuth>
        }
      >
        <Route path="/" element={<Dashboard />} />
        <Route path="/order" element={<Order />} />
        <Route path="/expenses" element={<Expenses />} />
        <Route path="/chores" element={<Chores />} />
      </Route>

      {/* Any other URL goes home */}
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  )
}

export default App
