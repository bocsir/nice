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

export function ExpandIcon({ className }: IconProps) {
  return (
    <SvgIcon className={className}>
      <path d="M8 3H5a2 2 0 0 0-2 2v3" />
      <path d="M16 3h3a2 2 0 0 1 2 2v3" />
      <path d="M8 21H5a2 2 0 0 1-2-2v-3" />
      <path d="M16 21h3a2 2 0 0 0 2-2v-3" />
    </SvgIcon>
  )
}

export function CollapseIcon({ className }: IconProps) {
  return (
    <SvgIcon className={className}>
      <path d="M8 3v3a2 2 0 0 1-2 2H3" />
      <path d="M16 3v3a2 2 0 0 0 2 2h3" />
      <path d="M8 21v-3a2 2 0 0 0-2-2H3" />
      <path d="M16 21v-3a2 2 0 0 1 2-2h3" />
    </SvgIcon>
  )
}

export function Rotate3DIcon({ className }: IconProps) {
  return (
    <SvgIcon className={className}>
      <path d="m15.194 13.707 3.814 1.86-1.86 3.814" />
      <path d="M16.472 7.528A5 10 0 1 0 13 21.798" />
      <path d="M21.798 11A10 5 0 1 0 19 15.571" />
    </SvgIcon>
  )
}

export function SwatchIcon({ className, color = 'currentColor' }: IconProps & { color?: string }) {
  return (
    <SvgIcon className={className}>
      <circle cx="12" cy="12" r="7" fill={color} />
    </SvgIcon>
  )
}
