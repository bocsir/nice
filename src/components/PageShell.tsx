import type { ReactNode } from 'react'

type PageShellProps = {
  children: ReactNode
}

export function PageShell({ children }: PageShellProps) {
  return (
    <main className="flex min-h-dvh flex-col bg-canvas p-5 text-white">
      <div className="mx-auto flex w-full max-w-[1600px] flex-1 flex-col">{children}</div>
    </main>
  )
}
