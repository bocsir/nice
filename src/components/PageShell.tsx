import type { ReactNode } from 'react'
import { Header } from './Header'

type PageShellProps = {
  children: ReactNode
  showCheckout?: boolean
}

export function PageShell({ children, showCheckout = true }: PageShellProps) {
  return (
    <main className="flex min-h-dvh flex-col bg-canvas p-5 text-white">
      <div className="mx-auto flex w-full max-w-[1600px] flex-1 flex-col">
        <Header showCheckout={showCheckout} />
        {children}
      </div>
    </main>
  )
}
