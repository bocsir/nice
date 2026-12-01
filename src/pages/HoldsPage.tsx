import { useEffect, useRef, useState } from 'react'
import { formatPrice, holds, holdTypes, type HoldType } from '../data/holds'
import { HoldViewer } from '../components/HoldViewer'
import { PageShell } from '../components/PageShell'
import { appHref } from '../lib/paths'

type HoldFilter = HoldType | 'all'

const filters: readonly HoldFilter[] = ['all', ...holdTypes]

type LazyHoldViewerProps = {
  model: string
  autoRotate: boolean
}

function LazyHoldViewer({ model, autoRotate }: LazyHoldViewerProps) {
  const containerRef = useRef<HTMLDivElement>(null)
  const [inView, setInView] = useState(false)

  useEffect(() => {
    const element = containerRef.current
    if (!element) return

    const observer = new IntersectionObserver(
      ([entry]) => setInView(entry.isIntersecting),
      { rootMargin: '400px 0px' },
    )

    observer.observe(element)
    return () => observer.disconnect()
  }, [])

  return (
    <div ref={containerRef} className="aspect-square w-full">
      {inView ? (
        <HoldViewer model={model} className="aspect-square w-full" autoRotate={autoRotate} />
      ) : (
        <div className="aspect-square w-full border border-line/40 bg-neutral-900/20" />
      )}
    </div>
  )
}

function controlClass(active: boolean) {
  return `border px-3 py-1.5 font-mono text-[10px] tracking-[0.2em] uppercase transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white ${
    active
      ? 'border-white bg-white text-neutral-950'
      : 'border-line/60 text-neutral-400 hover:text-white'
  }`
}

export function HoldsPage() {
  const [filter, setFilter] = useState<HoldFilter>('all')
  const [animated, setAnimated] = useState(true)
  const visibleHolds = filter === 'all' ? holds : holds.filter((hold) => hold.type === filter)

  return (
    <PageShell>
      <section className="flex flex-1 flex-col bg-canvas">
        <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
          <div role="group" aria-label="Filter holds by type" className="flex flex-wrap gap-2">
            {filters.map((type) => (
              <button
                key={type}
                type="button"
                onClick={() => setFilter(type)}
                aria-pressed={filter === type}
                className={controlClass(filter === type)}
              >
                {type}
              </button>
            ))}
          </div>

          <button
            type="button"
            onClick={() => setAnimated((current) => !current)}
            aria-pressed={animated}
            className={controlClass(animated)}
          >
            animations {animated ? 'on' : 'off'}
          </button>
        </div>

        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {visibleHolds.map((hold) => (
            <a
              key={hold.code}
              href={appHref(`/holds/${hold.code}`)}
              className="group flex flex-col gap-4 transition-opacity hover:opacity-80 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white"
            >
              <LazyHoldViewer model={hold.model} autoRotate={animated} />
              <div className="flex items-baseline justify-between gap-4">
                <span className="text-lg font-bold uppercase">{hold.code}</span>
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
