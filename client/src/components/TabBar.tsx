type Tab = { id: string; label: string; isDefault: boolean }

type Props = {
  tabs: Tab[]
  activeId: string
  onSelect: (id: string) => void
}

export default function TabBar({ tabs, activeId, onSelect }: Props) {
  return (
    <div className="flex items-end gap-1 px-4 border-b border-[#522653]">
      {tabs.map(tab => (
        <button
          key={tab.id}
          onClick={() => onSelect(tab.id)}
          className={`px-4 py-2.5 text-sm font-medium rounded-t transition-colors ${
            tab.id === activeId
              ? 'bg-white text-[#1d1c1d]'
              : 'text-[#cfc3d0] hover:text-white hover:bg-[#522653]'
          }`}
        >
          {tab.label}
        </button>
      ))}
    </div>
  )
}
