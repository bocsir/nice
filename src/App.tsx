import { useState } from 'react'
import { ViewerPlaceholder } from './components/ViewerPlaceholder'
import { ArrowLeftIcon, ArrowRightIcon, MinusIcon, PlusIcon } from './components/icons'
import { product } from './data/product'

export default function App() {
  const [quantity, setQuantity] = useState(2)
  const [confirmation, setConfirmation] = useState<string | null>(null)

  const decreaseQuantity = () => {
    setQuantity((current) => Math.max(1, current - 1))
    setConfirmation(null)
  }

  const increaseQuantity = () => {
    setQuantity((current) => current + 1)
    setConfirmation(null)
  }

  const addToCart = () => {
    setConfirmation(`Added ${quantity} × ${product.name} to your cart.`)
  }

  return (
    <main className="min-h-dvh bg-canvas p-5 text-white">
      <div className="mx-auto flex w-full max-w-[1600px] flex-col">
        <header className="flex items-center justify-between gap-4 pb-5">
          <a href="/" className="text-xl font-bold tracking-tight sm:text-2xl">
            NICEHOLDS.COM
          </a>

          <div className="inline-flex items-center gap-2">
            <span className="font-mono text-xl font-bold sm:text-2xl">{product.priceLabel}</span>
            <ArrowRightIcon className="size-5 text-white sm:size-6" />
          </div>
        </header>

        <section className="border border-line bg-canvas">
          <div className="flex items-stretch justify-between gap-4 pr-5 sm:pr-10">
            <a
              href="/"
              aria-label="Go back"
              className="-mt-px -ml-px grid size-[65px] shrink-0 place-items-center rounded-br-[20px] border-r border-b border-line bg-canvas transition-colors hover:bg-white/5 sm:size-[81px]"
            >
              <ArrowLeftIcon className="size-6 sm:size-7" />
            </a>
            <h1 className="flex items-center text-3xl font-bold tracking-tight sm:text-4xl">
              {product.code}
            </h1>
          </div>

          <div className="-mx-px -mb-px rounded-tl-[80px] rounded-br-[140px] border border-line px-5 py-10 sm:rounded-tl-[140px] sm:rounded-br-[260px] sm:px-10 sm:py-12 lg:rounded-tl-[200px] lg:rounded-br-[400px] lg:px-16 lg:py-14">
            <div className="grid gap-10 lg:grid-cols-2 lg:items-center lg:gap-20">
              <ViewerPlaceholder className="aspect-square w-full" />

              <div className="flex flex-col gap-8 lg:gap-12">
                <div className="flex flex-col gap-4">
                  <h2 className="text-2xl font-bold">{product.name}</h2>
                  <ul className="flex flex-col gap-1">
                    {product.specifications.map((specification) => (
                      <li key={specification.label} className="text-lg sm:text-xl">
                        <span className="text-neutral-400">{specification.label}</span>
                        <span className="mx-2 text-neutral-600">—</span>
                        <span>{specification.value}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="flex flex-col gap-3">
                  <div className="flex flex-wrap items-center gap-4 sm:gap-6">
                    <div className="inline-flex items-center gap-3 sm:gap-4">
                      <button
                        type="button"
                        onClick={decreaseQuantity}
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
                        onClick={increaseQuantity}
                        aria-label="Increase quantity"
                        className="grid size-10 place-items-center transition-colors hover:text-neutral-400 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
                      >
                        <PlusIcon className="size-5" />
                      </button>
                    </div>

                    <button
                      type="button"
                      onClick={addToCart}
                      className="inline-flex h-12 flex-1 items-center justify-center gap-2 bg-white px-4 text-sm font-semibold whitespace-nowrap uppercase tracking-wide text-neutral-950 transition-colors hover:bg-neutral-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white active:scale-[0.99] sm:flex-none sm:px-6"
                    >
                      <PlusIcon className="hidden size-4 sm:block" />
                      add to cart
                    </button>
                  </div>

                  <p
                    aria-live="polite"
                    className="min-h-5 font-mono text-xs text-neutral-500"
                  >
                    {confirmation}
                  </p>
                </div>
              </div>
            </div>
          </div>
        </section>
      </div>
    </main>
  )
}
