import { ToggleGroup, ToggleGroupItem } from '@/components/ui/toggle-group'

type Mode = 'single' | 'bulk'

interface ModeSelectorProps {
  mode: Mode
  onModeChange: (mode: Mode) => void
}

export function ModeSelector({ mode, onModeChange }: ModeSelectorProps) {
  return (
    <div className="flex justify-center mb-8">
      <ToggleGroup
        type="single"
        value={mode}
        onValueChange={(value) => value && onModeChange(value as Mode)}
        className="bg-muted/30 border border-border rounded-lg p-1"
      >
        <ToggleGroupItem
          value="single"
          aria-label="Single Item"
          className="rounded-md px-4 py-2 text-sm font-semibold data-[state=on]:bg-card data-[state=on]:text-foreground data-[state=on]:shadow-sm"
        >
          Isang Produkto
        </ToggleGroupItem>
        <ToggleGroupItem
          value="bulk"
          aria-label="Bulk CSV"
          className="rounded-md px-4 py-2 text-sm font-semibold data-[state=on]:bg-card data-[state=on]:text-foreground data-[state=on]:shadow-sm"
        >
          Maramihan (CSV Bulk)
        </ToggleGroupItem>
      </ToggleGroup>
    </div>
  )
}
