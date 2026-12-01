import { useState } from 'react'
import { addCartItem } from '../data/cart'
import { formatPrice, type CatalogHold } from '../data/holds'
import { curvedPanel, primaryButton } from '../lib/classes'
import { HoldViewer } from './HoldViewer'
import { PageShell } from './PageShell'
import { PageTitleBar } from './PageTitleBar'
import { QuantityStepper } from './QuantityStepper'
import { PlusIcon } from './icons'

type HoldDetailProps = {
  hold: CatalogHold
}

export function HoldDetail({ hold }: HoldDetailProps) {
  const [quantity, setQuantity] = useState(1)
  const [confirmation, setConfirmation] = useState('')

  const changeQuantity = (next: number) => {
    setQuantity(next)
    setConfirmation('')
  }

  const handleAddToCart = () => {
    addCartItem(hold.code, quantity)
    setConfirmation(`Added ${quantity} × ${hold.name} to your cart.`)
  }

  return (
    <PageShell>
      <section className="flex flex-1 flex-col border border-line bg-canvas">
        <PageTitleBar title={hold.code} />

        <div className={`${curvedPanel} justify-center`}>
          <div className="grid gap-10 lg:grid-cols-[minmax(0,480px)_minmax(0,1fr)] lg:items-center lg:gap-20">
            <HoldViewer
              model={hold.model}
              className="aspect-square w-full"
              showRotationControl
              showMeasurements
              showFullPageControl
              showColorPicker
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
                  <QuantityStepper size="lg" value={quantity} onChange={changeQuantity} />

                  <button
                    type="button"
                    onClick={handleAddToCart}
                    className={`${primaryButton} h-12 flex-1 gap-2 whitespace-nowrap px-4 active:scale-[0.99] sm:flex-none sm:px-6`}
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
