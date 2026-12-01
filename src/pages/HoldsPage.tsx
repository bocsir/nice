import { formatPrice, holds } from '../data/holds'
import { Header } from '../components/Header'
import { HoldViewer } from '../components/HoldViewer'
import { PageShell } from '../components/PageShell'
import { appHref } from '../lib/paths'

export function HoldsPage() {
  return (
    <PageShell>
      <Header />

      <section className="flex flex-1 flex-col border border-line bg-canvas p-5 sm:p-10">
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {holds.map((hold) => (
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
