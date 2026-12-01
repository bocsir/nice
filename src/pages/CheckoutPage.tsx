import { useState } from 'react'
import { cartLines, removeCartItem, setCartItemQuantity, summarizeCart, useCart } from '../data/cart'
import { formatPrice } from '../data/holds'
import { curvedPanel, primaryButton } from '../lib/classes'
import { appHref } from '../lib/paths'
import { PageShell } from '../components/PageShell'
import { PageTitleBar } from '../components/PageTitleBar'
import { QuantityStepper } from '../components/QuantityStepper'

export function CheckoutPage() {
  const cart = useCart()
  const [notice, setNotice] = useState('')

  const lines = cartLines(cart)
  const { itemCount, total } = summarizeCart(lines)

  return (
    <PageShell showCheckout={false}>
      <section className="flex flex-1 flex-col border border-line bg-canvas">
        <PageTitleBar title="cart" />

        {lines.length === 0 ? (
          <div className={`${curvedPanel} items-center justify-center text-center`}>
            <p className="text-xl">Your cart is empty.</p>
            <a href={appHref('/')} className={`${primaryButton} mt-5 h-11 px-5`}>
              browse holds
            </a>
          </div>
        ) : (
          <div className={curvedPanel}>
            <div className="grid gap-8 px-6 pt-6 sm:px-8 sm:pt-8 lg:grid-cols-[minmax(0,1fr)_320px] lg:gap-12">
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
                      <QuantityStepper
                        value={quantity}
                        min={0}
                        label={`${hold.name} quantity`}
                        onChange={(value) => setCartItemQuantity(hold.code, value)}
                      />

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

                <div className="mt-4 flex justify-between gap-4 text-sm">
                  <span className="text-neutral-400">items</span>
                  <span className="font-mono">{itemCount}</span>
                </div>

                <div className="mt-4 flex justify-between gap-4 border-t border-line/40 pt-4 text-lg font-bold">
                  <span>total</span>
                  <span className="font-mono">{formatPrice(total)}</span>
                </div>

                <button
                  type="button"
                  onClick={() => setNotice('Payment integration is not connected yet.')}
                  className={`${primaryButton} mt-6 h-12 w-full px-4 active:scale-[0.99]`}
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
