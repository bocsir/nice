import { MinusIcon, PlusIcon } from './icons'

type QuantityStepperProps = {
  value: number
  onChange: (value: number) => void
  min?: number
  label?: string
  size?: 'sm' | 'lg'
}

export function QuantityStepper({
  value,
  onChange,
  min = 1,
  label = 'quantity',
  size = 'sm',
}: QuantityStepperProps) {
  const large = size === 'lg'
  const buttonClass = `grid place-items-center transition-colors hover:text-neutral-400 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white disabled:pointer-events-none disabled:opacity-30 ${
    large ? 'size-10' : 'size-8'
  }`
  const iconClass = large ? 'size-5' : 'size-4'

  return (
    <div className={`inline-flex items-center ${large ? 'gap-3 sm:gap-4' : 'gap-2'}`}>
      <button
        type="button"
        onClick={() => onChange(value - 1)}
        disabled={value <= min}
        aria-label={`Decrease ${label}`}
        className={buttonClass}
      >
        <MinusIcon className={iconClass} />
      </button>
      <output
        aria-label="Quantity"
        className={`text-center font-mono tabular-nums ${large ? 'w-10 text-2xl' : 'w-6'}`}
      >
        x{value}
      </output>
      <button
        type="button"
        onClick={() => onChange(value + 1)}
        aria-label={`Increase ${label}`}
        className={buttonClass}
      >
        <PlusIcon className={iconClass} />
      </button>
    </div>
  )
}
