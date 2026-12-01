import { cartLines, summarizeCart, useCart } from '../data/cart'
import { formatPrice } from '../data/holds'
import { appHref } from '../lib/paths'
import { ArrowRightIcon } from './icons'

type HeaderProps = {
  showCheckout?: boolean
}

export function Header({ showCheckout = true }: HeaderProps) {
  const cart = useCart()
  const { total } = summarizeCart(cartLines(cart))

  return (
    <header className="flex items-center justify-between gap-4 pb-5">
      <a href={appHref('/')} className="text-xl font-bold tracking-tight sm:text-2xl">
        NICEHOLDS.COM
      </a>

      {showCheckout && (
        <a
          href={appHref('/checkout')}
          aria-label="checkout"
          className="group relative inline-flex items-center gap-2"
        >
          <span className="font-mono text-xl font-bold sm:text-2xl">
            {total > 0 ? formatPrice(total) : '$$$'}
          </span>
          <ArrowRightIcon className="size-5 text-white sm:size-6" />

          <span
            role="tooltip"
            className="pointer-events-none absolute top-full right-0 z-50 mt-2 border border-line bg-canvas px-2 py-1 font-mono text-[10px] tracking-[0.2em] whitespace-nowrap text-neutral-300 uppercase opacity-0 transition-opacity group-hover:opacity-100"
          >
            checkout
          </span>
        </a>
      )}
    </header>
  )
}
