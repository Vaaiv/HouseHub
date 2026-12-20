import { House, ListChecks, LogOut, ShoppingCart, Wallet } from 'lucide-react'
import { NavLink } from 'react-router'
import { Button } from '@/components/ui/button'
import { useAuth } from '@/context/useAuth'
import type { Member } from '@/types'
import { MemberAvatar } from './MemberAvatar'

// The four main pages. The sidebar and the bottom tabs both use this list.
const links = [
  { to: '/', label: 'Home', Icon: House },
  { to: '/order', label: 'Order', Icon: ShoppingCart },
  { to: '/expenses', label: 'Expenses', Icon: Wallet },
  { to: '/chores', label: 'Chores', Icon: ListChecks },
]

// Three pieces of navigation:
// 1. Top header: always shown.
// 2. Left icon sidebar: computers and tablets (md: and up).
// 3. Bottom tab bar: phones only.
export function Navbar() {
  const { user, house, logout } = useAuth()

  // Find the logged-in user's member info, for their avatar.
  let me: Member | undefined = undefined
  if (house && user) {
    me = house.members.find((m) => m.id === user.id)
  }

  return (
    <>
      {/* 1. Top header */}
      <header className="sticky top-0 z-30 h-14 border-b bg-background/80 backdrop-blur">
        <div className="flex h-full items-center gap-3 px-4 md:px-6">
          <NavLink to="/" className="flex items-center gap-2">
            <span className="flex size-8 items-center justify-center rounded-lg bg-primary text-primary-foreground">
              <House className="size-4" />
            </span>
            <span className="font-semibold tracking-tight">House Hub</span>
          </NavLink>

          {house && <span className="ml-2 hidden text-sm text-muted-foreground sm:inline">/ {house.name}</span>}

          <div className="ml-auto flex items-center gap-2">
            <Button variant="outline" size="sm" asChild>
              <NavLink to="/order">
                <ShoppingCart />
                <span className="hidden sm:inline">Group order</span>
              </NavLink>
            </Button>

            {me && <MemberAvatar member={me} />}

            <Button variant="ghost" size="icon-sm" onClick={logout} aria-label="Log out" title="Log out">
              <LogOut />
            </Button>
          </div>
        </div>
      </header>

      {/* 2. Left icon sidebar (md: and up) */}
      <aside className="fixed bottom-0 left-0 top-14 z-20 hidden w-20 flex-col items-center gap-1 border-r bg-background py-3 md:flex">
        {links.map((link) => (
          <NavLink
            key={link.to}
            to={link.to}
            end={link.to === '/'}
            className={({ isActive }) =>
              'flex w-16 flex-col items-center gap-1 rounded-lg py-2.5 text-[11px] font-medium transition-colors ' +
              (isActive ? 'bg-muted text-foreground' : 'text-muted-foreground hover:bg-muted/60 hover:text-foreground')
            }
          >
            <link.Icon className="size-5" />
            {link.label}
          </NavLink>
        ))}
      </aside>

      {/* 3. Bottom tabs (phones only) */}
      <nav className="fixed inset-x-0 bottom-0 z-30 border-t bg-background md:hidden">
        <div className="grid h-16 grid-cols-4">
          {links.map((link) => (
            <NavLink
              key={link.to}
              to={link.to}
              end={link.to === '/'}
              className={({ isActive }) =>
                'flex flex-col items-center justify-center gap-1 text-[11px] font-medium ' +
                (isActive ? 'text-foreground' : 'text-muted-foreground')
              }
            >
              <link.Icon className="size-5" />
              {link.label}
            </NavLink>
          ))}
        </div>
      </nav>
    </>
  )
}
