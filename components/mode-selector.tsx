import { ToggleGroup, ToggleGroupItem } from '@/components/ui/toggle-group'

type Mode = 'single' | 'bulk'

interface ModeSelectorProps {
  mode: Mode
  onModeChange: (mode: Mode) => void
}

export function ModeSelector({ mode, onModeChange }: ModeSelectorProps) {
  return (
    <div className="flex justify-center mb-4">
      <div className="inline-flex bg-card border border-border rounded-xl p-1 gap-1">
        <button
          type="button"
          onClick={() => onModeChange('single')}
          className={`px-4 py-2 rounded-lg text-sm font-medium transition-all ${
            mode === 'single'
              ? 'bg-secondary text-foreground border border-border/60 shadow-sm'
              : 'text-muted-foreground hover:text-foreground'
          }`}
        >
          Isang Produkto
        </button>
        <button
          type="button"
          onClick={() => onModeChange('bulk')}
          className={`px-4 py-2 rounded-lg text-sm font-medium transition-all ${
            mode === 'bulk'
              ? 'bg-secondary text-foreground border border-border/60 shadow-sm'
              : 'text-muted-foreground hover:text-foreground'
          }`}
        >
          Maramihan
        </button>
      </div>
    </div>
  )
}
