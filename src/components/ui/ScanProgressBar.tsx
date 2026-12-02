import { dsMotionSafe } from './ds-focus'

type ScanProgressBarProps = {
  label: string
  value: number
  visible?: boolean
}

/** Accessible progress meter for the scan crop and fingerprint steps. */
export default function ScanProgressBar({ label, value, visible = true }: ScanProgressBarProps) {
  if (!visible) return null
  const now = Math.round(Math.min(100, Math.max(0, value)))
  return (
    <div className="mb-4 font-ds-sans">
      <p className="mb-1.5 font-ds-mono text-ds-meta uppercase tracking-wide text-ds-muted">{label}</p>
      <div
        className="h-2.5 overflow-hidden rounded-ds-sm border border-ds-line bg-ds-surface-soft"
        role="progressbar"
        aria-valuenow={now}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-label={label}
      >
        <div
          className={`h-full bg-ds-accent ${dsMotionSafe}`}
          style={{ width: `${now}%` }}
        />
      </div>
    </div>
  )
}