import { buildWalmartLink } from '../services/walmartLink.js'

function BillPage({ cart }) {
  const link = buildWalmartLink(cart)

  return (
    <main className="p-6">
      <h1 className="text-2xl font-bold">Bill</h1>

      {/* Backup in case the browser blocked the new tab. */}
      {link !== '' && (
        <a
          href={link}
          target="_blank"
          rel="noreferrer"
          className="mt-4 inline-block text-green-700 underline"
        >
          Open Walmart cart
        </a>
      )}
    </main>
  )
}

export default BillPage
