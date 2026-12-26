function CartPage({ userName }) {
  return (
    <main className="p-6">
      <h1 className="text-2xl font-bold">Shared cart</h1>
      <p>Shopping as: {userName}</p>
    </main>
  )
}

export default CartPage
