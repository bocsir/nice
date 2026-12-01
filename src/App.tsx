import { useEffect } from 'react'
import { HoldDetail } from './components/HoldDetail'
import { findHold } from './data/holds'
import { appRoutePath } from './lib/paths'
import { CheckoutPage } from './pages/CheckoutPage'
import { HoldsPage } from './pages/HoldsPage'

function holdFromPath(pathname: string) {
  const match = pathname.match(/^\/holds\/([^/]+)\/?$/)
  if (!match) return null
  return findHold(decodeURIComponent(match[1])) ?? null
}

export default function App() {
  const pathname = appRoutePath()
  const hold = holdFromPath(pathname)
  const isCheckout = /^\/checkout\/?$/.test(pathname)

  useEffect(() => {
    document.title = isCheckout
      ? 'NICEHOLDS — Checkout'
      : hold
        ? `NICEHOLDS — ${hold.name}`
        : 'NICEHOLDS'
  }, [hold, isCheckout])

  if (isCheckout) return <CheckoutPage />
  return hold ? <HoldDetail hold={hold} /> : <HoldsPage />
}
