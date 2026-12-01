import { useState } from 'react'
import { addCartItem } from '../data/cart'
import { formatPrice, type CatalogHold } from '../data/holds'
import { appHref } from '../lib/paths'
import { Header } from './Header'
import { HoldViewer } from './HoldViewer'
import { PageShell } from './PageShell'
import { ArrowLeftIcon, MinusIcon, PlusIcon } from './icons'

type HoldDetailProps = {
  hold: CatalogHold
}

export function HoldDetail({ hold }: HoldDetailProps) {
  const [quantity, setQuantity] = useState(1)
  const [confirmation, setConfirmation] = useState('')

  const changeQuantity = (delta: number) => {
    setQuantity((current) => Math.max(1, current + delta))
    setConfirmation('')
  }

  const handleAddToCart = () => {
    addCartItem(hold.code, quantity)
    setConfirmation(`Added ${quantity} × ${hold.name} to your cart.`)
  }

  return (
    <PageShell>
      <Header />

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
            {hold.code}
          </h1>
        </div>

        <div className="-mx-px -mb-px flex flex-1 flex-col justify-center rounded-tl-[80px] rounded-br-[140px] border border-line px-5 py-10 sm:rounded-tl-[140px] sm:rounded-br-[260px] sm:px-10 sm:py-12 lg:rounded-tl-[200px] lg:rounded-br-[400px] lg:px-16 lg:py-14">
          <div className="grid gap-10 lg:grid-cols-[minmax(0,400px)_minmax(0,1fr)] lg:items-center lg:gap-20">
            <HoldViewer
              model={hold.model}
              className="aspect-square w-full"
              showRotationControl
              showMeasurements
              showFullPageControl
            />

            <div className="flex flex-col gap-8 lg:gap-12">
              <div className="flex flex-col gap-4">
                <div className="flex flex-wrap items-baseline justify-between gap-3">
                  <h2 className="text-2xl font-bold">{hold.name}</h2>
                  <span className="font-mono text-lg text-neutral-400">
                    {formatPrice(hold.price)}
                  </span>
                </div>
                <p className="max-w-prose text-lg text-neutral-300 sm:text-xl">{hold.description}</p>
              </div>

              <div className="flex flex-col gap-3">
                <div className="flex flex-wrap items-center gap-4 sm:gap-6">
                  <div className="inline-flex items-center gap-3 sm:gap-4">
                    <button
                      type="button"
                      onClick={() => changeQuantity(-1)}
                      disabled={quantity === 1}
                      aria-label="Decrease quantity"
                      className="grid size-10 place-items-center transition-colors hover:text-neutral-400 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white disabled:pointer-events-none disabled:opacity-30"
                    >
                      <MinusIcon className="size-5" />
                    </button>
                    <output
                      aria-label="Quantity"
                      className="w-10 text-center font-mono text-2xl tabular-nums"
                    >
                      x{quantity}
                    </output>
                    <button
                      type="button"
                      onClick={() => changeQuantity(1)}
                      aria-label="Increase quantity"
                      className="grid size-10 place-items-center transition-colors hover:text-neutral-400 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
                    >
                      <PlusIcon className="size-5" />
                    </button>
                  </div>

                  <button
                    type="button"
                    onClick={handleAddToCart}
                    className="inline-flex h-12 flex-1 items-center justify-center gap-2 bg-white px-4 text-sm font-semibold whitespace-nowrap uppercase tracking-wide text-neutral-950 transition-colors hover:bg-neutral-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white active:scale-[0.99] sm:flex-none sm:px-6"
                  >
                    <PlusIcon className="hidden size-4 sm:block" />
                    add to cart
                  </button>
                </div>

                <p aria-live="polite" className="min-h-5 font-mono text-xs text-neutral-500">
                  {confirmation}
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>
    </PageShell>
  )
}
