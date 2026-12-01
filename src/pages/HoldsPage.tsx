import { useState } from 'react'
import { formatPrice, holds, holdTypes, type HoldType } from '../data/holds'
import { HoldViewer } from '../components/HoldViewer'
import { PageShell } from '../components/PageShell'
import { appHref } from '../lib/paths'

type HoldFilter = HoldType | 'all'

const filters: readonly HoldFilter[] = ['all', ...holdTypes]

export function HoldsPage() {
  const [filter, setFilter] = useState<HoldFilter>('all')
  const visibleHolds = filter === 'all' ? holds : holds.filter((hold) => hold.type === filter)

  return (
    <PageShell>
      <section className="flex flex-1 flex-col bg-canvas">
        <div
          role="group"
          aria-label="Filter holds by type"
          className="mb-6 flex flex-wrap gap-2"
        >
          {filters.map((type) => (
            <button
              key={type}
              type="button"
              onClick={() => setFilter(type)}
              aria-pressed={filter === type}
              className={`border px-3 py-1.5 font-mono text-[10px] tracking-[0.2em] uppercase transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white ${
                filter === type
                  ? 'border-white bg-white text-neutral-950'
                  : 'border-line/60 text-neutral-400 hover:text-white'
              }`}
            >
              {type}
            </button>
          ))}
        </div>

        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {visibleHolds.map((hold) => (
            <a
              key={hold.code}
              href={appHref(`/holds/${hold.code}`)}
              className="group flex flex-col gap-4 transition-opacity hover:opacity-80 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white"
            >
              <HoldViewer model={hold.model} className="aspect-square w-full" />
              <div className="flex items-baseline justify-between gap-4">
                <span className="text-lg font-bold">{hold.code}</span>
                <span className="font-mono text-sm text-neutral-400">
                  {formatPrice(hold.price)}
                </span>
              </div>
            </a>
          ))}
        </div>
      </section>
    </PageShell>
  )
}
