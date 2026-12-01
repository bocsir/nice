import { appHref } from '../lib/paths'
import { ArrowLeftIcon } from './icons'

type PageTitleBarProps = {
  title: string
}

export function PageTitleBar({ title }: PageTitleBarProps) {
  return (
    <div className="flex items-stretch justify-between gap-4 pr-5 sm:pr-10">
      <a
        href={appHref('/')}
        aria-label="Back to all holds"
        className="-mt-px -ml-px grid size-[65px] shrink-0 place-items-center rounded-br-[20px] border-r border-b border-line bg-canvas transition-colors hover:bg-white/5 sm:size-[81px]"
      >
        <ArrowLeftIcon className="size-6 sm:size-7" />
      </a>
      <h1 className="flex items-center text-3xl font-bold tracking-tight uppercase sm:text-4xl">
        {title}
      </h1>
    </div>
  )
}
