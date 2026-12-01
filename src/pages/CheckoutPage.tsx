import { useState } from 'react'
import { removeCartItem, setCartItemQuantity, useCart } from '../data/cart'
import { findHold, formatPrice, type CatalogHold } from '../data/holds'
import { Header } from '../components/Header'
import { PageShell } from '../components/PageShell'
import { ArrowLeftIcon, MinusIcon, PlusIcon } from '../components/icons'
import { appHref } from '../lib/paths'

type CartLine = {
  hold: CatalogHold
  quantity: number
}

const curvedContent =
  '-mx-px -mb-px flex flex-1 flex-col rounded-tl-[80px] rounded-br-[140px] border border-line px-5 py-10 sm:rounded-tl-[140px] sm:rounded-br-[260px] sm:px-10 sm:py-12 lg:rounded-tl-[200px] lg:rounded-br-[400px] lg:px-16 lg:py-14'

export function CheckoutPage() {
  const cart = useCart()
  const [notice, setNotice] = useState('')

  const lines: CartLine[] = Object.entries(cart).flatMap(([code, quantity]) => {
    const hold = findHold(code)
    return hold ? [{ hold, quantity }] : []
  })

  const total = lines.reduce((sum, line) => sum + line.hold.price * line.quantity, 0)
  const itemCount = lines.reduce((sum, line) => sum + line.quantity, 0)

  return (
    <PageShell>
      <Header showCheckout={false} />

      <section className="flex flex-1 flex-col border border-line bg-canvas">
        <div className="flex items-stretch justify-between gap-4 pr-5 sm:pr-10">
          <a
            href={appHref('/')}
            aria-label="Back to all holds"
            className="-mt-px -ml-px grid size-[65px] shrink-0 place-items-center rounded-br-[20px] border-r border-b border-line bg-canvas transition-colors hover:bg-white/5 sm:size-[81px]"
          >
            <ArrowLeftIcon className="size-6 sm:size-7" />
          </a>
          <h1 className="flex items-center text-3xl font-bold tracking-tight uppercase sm:text-4xl">
            cart
          </h1>
        </div>

        {lines.length === 0 ? (
          <div className={`${curvedContent} items-center justify-center text-center`}>
            <p className="text-xl">Your cart is empty.</p>
            <a
              href={appHref('/')}
              className="mt-5 inline-flex h-11 items-center justify-center bg-white px-5 text-sm font-semibold uppercase tracking-wide text-neutral-950 transition-colors hover:bg-neutral-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
            >
              browse holds
            </a>
          </div>
        ) : (
          <div className={curvedContent}>
            <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_320px] lg:gap-12">
              <ul className="divide-y divide-line/40">
                {lines.map(({ hold, quantity }) => (
                  <li
                    key={hold.code}
                    className="flex flex-col gap-4 py-4 first:pt-0 last:pb-0 sm:flex-row sm:items-center sm:justify-between"
                  >
                    <div className="flex flex-col gap-1">
                      <a
                        href={appHref(`/holds/${hold.code}`)}
                        className="text-lg font-bold transition-colors hover:text-neutral-300"
                      >
                        {hold.name}
                      </a>
                      <span className="font-mono text-[10px] tracking-[0.2em] uppercase text-neutral-500">
                        {hold.code} · {formatPrice(hold.price)} each
                      </span>
                    </div>

                    <div className="flex flex-wrap items-center gap-5 sm:gap-6">
                      <div className="inline-flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => setCartItemQuantity(hold.code, quantity - 1)}
                          aria-label={`Decrease ${hold.name} quantity`}
                          className="grid size-8 place-items-center transition-colors hover:text-neutral-400 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
                        >
                          <MinusIcon className="size-4" />
                        </button>
                        <span className="w-6 text-center font-mono tabular-nums">x{quantity}</span>
                        <button
                          type="button"
                          onClick={() => setCartItemQuantity(hold.code, quantity + 1)}
                          aria-label={`Increase ${hold.name} quantity`}
                          className="grid size-8 place-items-center transition-colors hover:text-neutral-400 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
                        >
                          <PlusIcon className="size-4" />
                        </button>
                      </div>

                      <span className="w-16 text-right font-mono">
                        {formatPrice(hold.price * quantity)}
                      </span>

                      <button
                        type="button"
                        onClick={() => removeCartItem(hold.code)}
                        className="font-mono text-[10px] tracking-[0.2em] uppercase text-neutral-500 transition-colors hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
                      >
                        remove
                      </button>
                    </div>
                  </li>
                ))}
              </ul>

              <aside className="self-start border border-line p-5">
                <h2 className="font-mono text-xs tracking-[0.2em] uppercase text-neutral-400">
                  summary
                </h2>

                <div className="mt-4 flex flex-col gap-2 border-b border-line/40 pb-4 text-sm">
                  <div className="flex justify-between gap-4">
                    <span className="text-neutral-400">items</span>
                    <span className="font-mono">{itemCount}</span>
                  </div>
                  <div className="flex justify-between gap-4">
                    <span className="text-neutral-400">subtotal</span>
                    <span className="font-mono">{formatPrice(total)}</span>
                  </div>
                </div>

                <div className="flex justify-between gap-4 pt-4 text-lg font-bold">
                  <span>total</span>
                  <span className="font-mono">{formatPrice(total)}</span>
                </div>

                <button
                  type="button"
                  onClick={() => setNotice('Payment integration is not connected yet.')}
                  className="mt-6 inline-flex h-12 w-full items-center justify-center bg-white px-4 text-sm font-semibold uppercase tracking-wide text-neutral-950 transition-colors hover:bg-neutral-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white active:scale-[0.99]"
                >
                  checkout
                </button>

                <p aria-live="polite" className="mt-3 min-h-4 font-mono text-xs text-neutral-500">
                  {notice}
                </p>
              </aside>
            </div>
          </div>
        )}
      </section>
    </PageShell>
  )
}
