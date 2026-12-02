import { Chip } from '@/components/ui/ds-index'

export type ScanMode = 'own' | 'demo'

/** Switches between scanning the visitor's own photo and the built-in demo samples. */
export default function ScanModeTabs({
  mode,
  onChange,
  disabled = false,
}: {
  mode: ScanMode
  onChange: (mode: ScanMode) => void
  disabled?: boolean
}) {
  const tabs: Array<{ id: ScanMode; label: string }> = [
    { id: 'own', label: 'Your photo' },
    { id: 'demo', label: 'Demo' },
  ]
  return (
    <div className="mb-4 grid grid-cols-2 gap-2" role="tablist" aria-label="Scanner mode">
      {tabs.map((tab) => (
        <Chip
          key={tab.id}
          id={`scan-tab-${tab.id}`}
          role="tab"
          aria-selected={mode === tab.id}
          variant={mode === tab.id ? 'selected' : 'default'}
          disabled={disabled}
          className="w-full justify-center"
          onClick={() => onChange(tab.id)}
        >
          {tab.label}
        </Chip>
      ))}
    </div>
  )
}