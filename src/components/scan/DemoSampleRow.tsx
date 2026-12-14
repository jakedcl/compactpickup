import type { DemoSample } from '@/lib/scan/demo-samples'

/** Mobile only: a small row of sample photos under the scan box, for visitors with no truck photo handy. */
export default function DemoSampleRow({
  samples,
  disabled,
  onPick,
}: {
  samples: DemoSample[]
  disabled: boolean
  onPick: (sample: DemoSample) => void
}) {
  return (
    <div className="demo-row" role="group" aria-label="Try a sample">
      <p className="demo-row-title">Try a sample</p>
      <ul className="demo-row-list">
        {samples.map((sample) => (
          <li key={sample.id}>
            <button
              type="button"
              className="demo-row-item"
              disabled={disabled}
              aria-label={`Try a sample: ${sample.label}`}
              onClick={() => onPick(sample)}
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={sample.src} alt="" loading="lazy" decoding="async" />
            </button>
          </li>
        ))}
      </ul>
    </div>
  )
}
