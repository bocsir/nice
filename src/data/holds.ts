import { parse } from 'yaml'
import holdsYaml from './holds.yaml?raw'

export const holdTypes = ['crimp', 'pinch', 'pocket'] as const
export type HoldType = (typeof holdTypes)[number]

export type Hold = {
  type: HoldType
  name: string
  price: number
  description: string
  model: string
}

export type CatalogHold = Hold & {
  code: string
}

const entries = parse(holdsYaml) as Hold[]
const counts: Record<HoldType, number> = { crimp: 0, pinch: 0, pocket: 0 }

export const holds: CatalogHold[] = entries.map((hold) => {
  const code = `${hold.type}-${counts[hold.type]}`
  counts[hold.type] += 1
  return { ...hold, code }
})

const holdsByCode = new Map(holds.map((hold) => [hold.code, hold]))

export function findHold(code: string) {
  return holdsByCode.get(code)
}

const priceFormatter = new Intl.NumberFormat('en-US', {
  style: 'currency',
  currency: 'USD',
  maximumFractionDigits: 0,
})

export function formatPrice(price: number) {
  return priceFormatter.format(price)
}
