// All the shared data shapes for House Hub.
// These only describe data. There is no logic in this file.

// A person with an account.
export type User = {
  id: string
  name: string
  email: string
  houseId: string | null // null until they create or join a house
}

// A person inside a house, as shown around the app.
export type Member = {
  id: string // same as their User id
  name: string
  color: string // avatar colors, Tailwind classes like "bg-sky-100 text-sky-700"
}

// One shared apartment.
export type House = {
  id: string
  name: string
  joinCode: string // 6 characters, roommates type this to join
  members: Member[]
}

// Something you can buy. Later this comes from the Walmart API.
export type Product = {
  id: string
  name: string
  size: string // like "1 gal" or "12 ct"
  price: number
  emoji: string // stands in for a product photo for now
  category: string // like "Produce" or "Household", used to group the menu
}

// One line in a group order: who added which product, and how many.
export type OrderItem = {
  id: string
  product: Product
  memberId: string // who added it
  quantity: number
}

// "open" = people are still adding items
// "placed" = sent to Walmart, waiting for delivery
// "delivered" = arrived, the bill gets split
export type OrderStatus = 'open' | 'placed' | 'delivered'

export type Order = {
  id: string
  houseId: string
  status: OrderStatus
  startedBy: string // member id: only they can place it, and their card pays
  items: OrderItem[]
  stillAdding: string[] // ids of members who turned on "Wait, I'm still adding"
  tax: number // 0 while open, set when the order is placed
}

// How much one member owes for one expense.
export type Split = {
  memberId: string
  amount: number
}

// A shared cost: who paid, and how it is split.
export type Expense = {
  id: string
  houseId: string
  description: string
  amount: number
  paidBy: string // member id
  splits: Split[]
  date: string // "YYYY-MM-DD"
}

export type Chore = {
  id: string
  houseId: string
  title: string
  assignedTo: string // member id
  dayOfWeek: number // 0 = Sunday, 1 = Monday, ... 6 = Saturday
  done: boolean
}
