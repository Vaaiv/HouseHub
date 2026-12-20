// Fake data so the app works without a backend.
// The api/ functions read and change these arrays.
// Everything resets when you refresh the page.

import type { Chore, Expense, House, Order, Product, User } from './types'

// The demo account to log in with is alex@househub.app (any password).
export const users: User[] = [
  { id: 'u1', name: 'Alex', email: 'alex@househub.app', houseId: 'h1' },
  { id: 'u2', name: 'Rahul', email: 'rahul@househub.app', houseId: 'h1' },
  { id: 'u3', name: 'Sam', email: 'sam@househub.app', houseId: 'h1' },
  { id: 'u4', name: 'Priya', email: 'priya@househub.app', houseId: 'h1' },
  { id: 'u5', name: 'Maya', email: 'maya@househub.app', houseId: 'h1' },
]

// Avatar colors handed out to members, in this order.
export const avatarColors = [
  'bg-sky-100 text-sky-700',
  'bg-violet-100 text-violet-700',
  'bg-rose-100 text-rose-700',
  'bg-teal-100 text-teal-700',
  'bg-amber-100 text-amber-700',
  'bg-indigo-100 text-indigo-700',
  'bg-pink-100 text-pink-700',
  'bg-lime-100 text-lime-700',
]

export const houses: House[] = [
  {
    id: 'h1',
    name: 'Maple Street Apt',
    joinCode: 'HUB123',
    members: [
      { id: 'u1', name: 'Alex', color: 'bg-sky-100 text-sky-700' },
      { id: 'u2', name: 'Rahul', color: 'bg-violet-100 text-violet-700' },
      { id: 'u3', name: 'Sam', color: 'bg-rose-100 text-rose-700' },
      { id: 'u4', name: 'Priya', color: 'bg-teal-100 text-teal-700' },
      { id: 'u5', name: 'Maya', color: 'bg-amber-100 text-amber-700' },
    ],
  },
]

export const products: Product[] = [
  { id: 'p1', name: 'Whole Milk', size: '1 gal', price: 3.48, emoji: '🥛', category: 'Dairy & Eggs' },
  { id: 'p2', name: 'Large Eggs', size: '12 ct', price: 2.97, emoji: '🥚', category: 'Dairy & Eggs' },
  { id: 'p3', name: 'Bananas', size: '1 bunch', price: 1.54, emoji: '🍌', category: 'Produce' },
  { id: 'p4', name: 'White Bread', size: '20 oz', price: 1.98, emoji: '🍞', category: 'Pantry' },
  { id: 'p5', name: 'Chicken Breast', size: '2.5 lb', price: 9.87, emoji: '🍗', category: 'Meat' },
  { id: 'p6', name: 'Long Grain Rice', size: '5 lb', price: 4.12, emoji: '🍚', category: 'Pantry' },
  { id: 'p7', name: 'Pasta', size: '16 oz', price: 1.28, emoji: '🍝', category: 'Pantry' },
  { id: 'p8', name: 'Pasta Sauce', size: '24 oz', price: 2.64, emoji: '🥫', category: 'Pantry' },
  { id: 'p9', name: 'Cheddar Cheese', size: '8 oz', price: 2.48, emoji: '🧀', category: 'Dairy & Eggs' },
  { id: 'p10', name: 'Apples', size: '3 lb', price: 4.47, emoji: '🍎', category: 'Produce' },
  { id: 'p11', name: 'Coffee', size: '12 oz', price: 7.98, emoji: '☕', category: 'Drinks' },
  { id: 'p12', name: 'Orange Juice', size: '52 oz', price: 3.98, emoji: '🧃', category: 'Drinks' },
  { id: 'p13', name: 'Paper Towels', size: '6 rolls', price: 8.97, emoji: '🧻', category: 'Household' },
  { id: 'p14', name: 'Dish Soap', size: '19 oz', price: 2.97, emoji: '🧴', category: 'Household' },
  { id: 'p15', name: 'Trash Bags', size: '40 ct', price: 7.47, emoji: '🗑️', category: 'Household' },
  { id: 'p16', name: 'Frozen Pizza', size: '1 pizza', price: 4.98, emoji: '🍕', category: 'Snacks & Frozen' },
  { id: 'p17', name: 'Avocados', size: '4 ct', price: 3.24, emoji: '🥑', category: 'Produce' },
  { id: 'p18', name: 'Potato Chips', size: '8 oz', price: 3.78, emoji: '🥔', category: 'Snacks & Frozen' },
]

// Alex started this order, so Alex is the one who can place it.
// It is under $35, so somebody still needs to add items.
export const orders: Order[] = [
  {
    id: 'o1',
    houseId: 'h1',
    status: 'open',
    startedBy: 'u1',
    items: [
      { id: 'i1', product: products[0], memberId: 'u1', quantity: 1 },
      { id: 'i2', product: products[10], memberId: 'u1', quantity: 1 },
      { id: 'i3', product: products[4], memberId: 'u2', quantity: 1 },
      { id: 'i4', product: products[5], memberId: 'u2', quantity: 1 },
      { id: 'i5', product: products[2], memberId: 'u3', quantity: 2 },
    ],
    stillAdding: ['u3'],
    tax: 0,
  },
]

export const expenses: Expense[] = [
  {
    id: 'e1',
    houseId: 'h1',
    description: 'Internet bill',
    amount: 60,
    paidBy: 'u2',
    splits: [
      { memberId: 'u1', amount: 12 },
      { memberId: 'u2', amount: 12 },
      { memberId: 'u3', amount: 12 },
      { memberId: 'u4', amount: 12 },
      { memberId: 'u5', amount: 12 },
    ],
    date: '2026-12-10',
  },
  {
    id: 'e2',
    houseId: 'h1',
    description: 'Cleaning supplies',
    amount: 40,
    paidBy: 'u1',
    splits: [
      { memberId: 'u1', amount: 8 },
      { memberId: 'u2', amount: 8 },
      { memberId: 'u3', amount: 8 },
      { memberId: 'u4', amount: 8 },
      { memberId: 'u5', amount: 8 },
    ],
    date: '2026-12-14',
  },
  {
    id: 'e3',
    houseId: 'h1',
    description: 'Pizza night',
    amount: 36,
    paidBy: 'u4',
    splits: [
      { memberId: 'u1', amount: 12 },
      { memberId: 'u4', amount: 12 },
      { memberId: 'u5', amount: 12 },
    ],
    date: '2026-12-16',
  },
]

// One chore for every day of the week, so "Today's chores" always shows something.
export const chores: Chore[] = [
  { id: 'c1', houseId: 'h1', title: 'Take out trash', assignedTo: 'u1', dayOfWeek: 0, done: false },
  { id: 'c2', houseId: 'h1', title: 'Clean kitchen', assignedTo: 'u2', dayOfWeek: 1, done: false },
  { id: 'c3', houseId: 'h1', title: 'Vacuum living room', assignedTo: 'u3', dayOfWeek: 2, done: false },
  { id: 'c4', houseId: 'h1', title: 'Clean bathroom', assignedTo: 'u4', dayOfWeek: 3, done: false },
  { id: 'c5', houseId: 'h1', title: 'Wipe counters', assignedTo: 'u5', dayOfWeek: 4, done: false },
  { id: 'c6', houseId: 'h1', title: 'Recycling', assignedTo: 'u1', dayOfWeek: 5, done: false },
  { id: 'c7', houseId: 'h1', title: 'Mop floors', assignedTo: 'u2', dayOfWeek: 6, done: false },
  { id: 'c8', houseId: 'h1', title: 'Water plants', assignedTo: 'u1', dayOfWeek: 6, done: true },
]

// Makes a new unique id, like "e-1766180000000-42".
export function makeId(prefix: string): string {
  const randomNumber = Math.floor(Math.random() * 1000)
  return prefix + '-' + Date.now() + '-' + randomNumber
}

// A real server sends brand new objects every time.
// We copy our data so pages can never change the mock data by accident.
export function copy<T>(data: T): T {
  return structuredClone(data)
}
