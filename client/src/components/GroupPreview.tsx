import type { Group } from '../types'

// Non-interactive snapshot of a group header, shown in the DragOverlay while
// dragging a group as a block.
export default function GroupPreview({ group, count }: { group: Group; count: number }) {
  return (
    <div className="flex items-center gap-1.5 px-2 py-1.5 rounded-md bg-[#f5f3f6] border border-[#e8e3ec] shadow-lg ring-1 ring-black/5 cursor-grabbing w-full">
      <svg width="12" height="16" viewBox="0 0 12 16" fill="currentColor" className="text-[#9e9fa0]" aria-hidden="true">
        <circle cx="4" cy="3" r="1.3" /><circle cx="8" cy="3" r="1.3" />
        <circle cx="4" cy="8" r="1.3" /><circle cx="8" cy="8" r="1.3" />
        <circle cx="4" cy="13" r="1.3" /><circle cx="8" cy="13" r="1.3" />
      </svg>
      <svg width="12" height="12" viewBox="0 0 16 16" fill="currentColor" className="text-[#616061]" aria-hidden="true">
        <path d="M4 6l4 4 4-4z" />
      </svg>
      <span className="text-sm font-bold text-[#1d1c1d]">{group.label}</span>
      <span className="font-normal text-xs text-[#868686]">{count}</span>
    </div>
  )
}
