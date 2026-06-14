import type { Message } from '../types'

// Non-interactive snapshot of a card, rendered inside the DragOverlay while dragging.
export default function MessageCardPreview({ message }: { message: Message }) {
  return (
    <div className="flex items-start gap-2 px-4 py-3 rounded-lg bg-white shadow-lg ring-1 ring-black/5 cursor-grabbing w-full">
      <div className="flex-shrink-0 w-9 h-9 rounded bg-[#4a154b] text-white text-xs font-bold flex items-center justify-center">
        {message.initials}
      </div>
      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-2">
          <span className="text-sm font-semibold text-[#1d1c1d]">{message.sender}</span>
          <span className="text-xs text-[#616061]">#{message.channel}</span>
        </div>
        <p className="text-sm text-[#1d1c1d] mt-0.5 line-clamp-2">{message.preview}</p>
      </div>
    </div>
  )
}
