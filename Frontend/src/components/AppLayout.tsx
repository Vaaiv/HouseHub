import { Outlet } from 'react-router'
import { Navbar } from './Navbar'

// The frame around the main pages: the Navbar, then the current page.
// <Outlet /> is where React Router puts the page that matches the URL.
export function AppLayout() {
  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      {/* md:pl-20 makes room for the left sidebar. pb-24 makes room for the phone tab bar. */}
      <main className="pb-24 md:pb-12 md:pl-20">
        <div className="mx-auto max-w-6xl px-4 pt-8 md:px-8">
          <Outlet />
        </div>
      </main>
    </div>
  )
}
