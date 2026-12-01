import type { ReactNode } from 'react'
import { Header } from './Header'

type PageShellProps = {
  children: ReactNode
  showCheckout?: boolean
}

export function PageShell({ children, showCheckout = true }: PageShellProps) {
  return (
    <main className="relative isolate flex min-h-dvh flex-col bg-canvas p-5 text-white">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-y-0 right-0 -z-10 hidden w-36 overflow-hidden select-none min-[1900px]:block"
      >
        <div className="flex h-full items-center justify-center">
          <span className="shrink-0 rotate-90 text-[8rem] leading-none font-bold tracking-[0.08em] whitespace-nowrap text-white/[0.03] uppercase">
            NICEHOLDSNICEHOLDSNICEHOLDSNICEHOLDS
          </span>
        </div>
      </div>

      <div className="mx-auto flex w-full max-w-[1600px] flex-1 flex-col">
        <Header showCheckout={showCheckout} />
        {children}
      </div>
    </main>
  )
}
