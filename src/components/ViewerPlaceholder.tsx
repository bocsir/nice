type ViewerPlaceholderProps = {
  className?: string
}

/**
 * Stand-in for the product viewer. Swap the inner markup for the
 * three.js canvas when the scene is ready — the sizing is already set.
 */
export function ViewerPlaceholder({ className = '' }: ViewerPlaceholderProps) {
  return (
    <div
      className={`relative grid place-items-center overflow-hidden border border-line/40 bg-neutral-900/20 ${className}`}
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[linear-gradient(to_right,rgba(255,255,255,0.03)_1px,transparent_1px),linear-gradient(to_bottom,rgba(255,255,255,0.03)_1px,transparent_1px)] bg-[size:40px_40px]"
      />

      <div className="relative px-6 text-center">
        <p className="font-mono text-[10px] tracking-[0.3em] uppercase text-neutral-500">
          3D viewer
        </p>
        <p className="mt-2 font-mono text-sm text-neutral-300">[ three.js canvas ]</p>
      </div>

      <span className="absolute right-4 bottom-4 font-mono text-[10px] tracking-[0.2em] uppercase text-neutral-600">
        hold p-01
      </span>
    </div>
  )
}
