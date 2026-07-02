import { type PlatformType } from '@/lib/calculations'

interface PlatformTabsProps {
  platform: PlatformType
  onPlatformChange: (platform: PlatformType) => void
}

const PLATFORMS = [
  { id: 'shopee' as const, label: 'Shopee', color: 'bg-orange-500', indicator: '🟠' },
  { id: 'lazada' as const, label: 'Lazada', color: 'bg-blue-600', indicator: '🔵' },
  { id: 'tiktok' as const, label: 'TikTok Shop', color: 'bg-black', indicator: '⚫' },
]

export function PlatformTabs({ platform, onPlatformChange }: PlatformTabsProps) {
  const getPlatformStyles = (id: PlatformType) => {
    const platformData = PLATFORMS.find(p => p.id === id)
    return platformData
  }

  return (
    <div className="flex gap-2 rounded-lg bg-card p-1 shadow-sm border border-border">
      {PLATFORMS.map(({ id, label, color }) => {
        const isActive = platform === id
        return (
          <button
            key={id}
            onClick={() => onPlatformChange(id)}
            className={`flex-1 flex items-center justify-center gap-2 px-4 py-3 rounded-md text-sm font-semibold transition-all duration-200 ${
              isActive
                ? `${color} text-white shadow-md`
                : 'text-foreground bg-muted hover:bg-muted/80'
            }`}
          >
            <span className="hidden sm:inline">{label}</span>
            <span className="sm:hidden">{label.split(' ')[0]}</span>
          </button>
        )
      })}
    </div>
  )
}
