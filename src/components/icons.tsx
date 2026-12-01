import type { ReactNode } from 'react'

type IconProps = {
  className?: string
}

type SvgIconProps = IconProps & {
  children: ReactNode
  strokeWidth?: number
}

function SvgIcon({ className, children, strokeWidth = 1.75 }: SvgIconProps) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={strokeWidth}
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden="true"
    >
      {children}
    </svg>
  )
}

export function ArrowLeftIcon({ className }: IconProps) {
  return (
    <SvgIcon className={className}>
      <path d="M19 12H5" />
      <path d="m12 19-7-7 7-7" />
    </SvgIcon>
  )
}

export function MinusIcon({ className }: IconProps) {
  return (
    <SvgIcon className={className} strokeWidth={2}>
      <path d="M5 12h14" />
    </SvgIcon>
  )
}

export function PlusIcon({ className }: IconProps) {
  return (
    <SvgIcon className={className} strokeWidth={2}>
      <path d="M12 5v14" />
      <path d="M5 12h14" />
    </SvgIcon>
  )
}

export function ArrowRightIcon({ className }: IconProps) {
  return (
    <SvgIcon className={className}>
      <path d="M5 12h14" />
      <path d="m12 5 7 7-7 7" />
    </SvgIcon>
  )
}
