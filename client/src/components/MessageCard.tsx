import type { Message } from '../types'

type Props = { message: Message }

export default function MessageCard({ message }: Props) {
  return (
    <div className="flex items-start gap-3 px-4 py-3 hover:bg-gray-50 rounded-lg cursor-pointer group relative">
      <div className="flex-shrink-0 w-9 h-9 rounded bg-[#4a154b] text-white text-xs font-bold flex items-center justify-center">
        {message.initials}
      </div>
      <div className="flex-1 min-w-0">
        <div className="flex items-baseline gap-2">
          <span className="text-sm font-semibold text-[#1d1c1d]">{message.sender}</span>
          <span className="text-xs text-[#616061]">#{message.channel}</span>
          <span className="text-xs text-[#616061] ml-auto">{message.timestamp}</span>
        </div>
        <p className="text-sm text-[#1d1c1d] mt-0.5 line-clamp-2">{message.preview}</p>
        {message.threadCount > 0 && (
          <span className="text-xs text-[#1264a3] mt-1 inline-flex items-center gap-1">
            <svg width="12" height="12" viewBox="0 0 16 16" fill="currentColor" aria-hidden="true">
              <path d="M2 2h12a1 1 0 0 1 1 1v7a1 1 0 0 1-1 1H9l-3 3v-3H2a1 1 0 0 1-1-1V3a1 1 0 0 1 1-1z"/>
            </svg>
            {message.threadCount} {message.threadCount === 1 ? 'reply' : 'replies'}
          </span>
        )}
      </div>
      <div className="absolute top-2 right-2 hidden group-hover:flex items-center gap-1 bg-white border border-gray-200 rounded shadow-sm">
        <button
          className="p-1.5 hover:bg-gray-100 rounded text-[#616061] hover:text-[#1d1c1d]"
          title="Move to tab"
          onClick={e => { e.stopPropagation(); console.log('move', message.id) }}
        >
          <svg width="14" height="14" viewBox="0 0 16 16" fill="currentColor" aria-hidden="true">
            <path d="M8 1v10M4 7l4 4 4-4M2 14h12" stroke="currentColor" strokeWidth="1.5" fill="none" strokeLinecap="round" strokeLinejoin="round"/>
          </svg>
        </button>
        <button
          className="p-1.5 hover:bg-gray-100 rounded text-[#616061] hover:text-[#1d1c1d]"
          title="Remove from Later"
          onClick={e => { e.stopPropagation(); console.log('remove', message.id) }}
        >
          <svg width="14" height="14" viewBox="0 0 16 16" fill="currentColor" aria-hidden="true">
            <path d="M3 3l10 10M13 3L3 13" stroke="currentColor" strokeWidth="1.5" fill="none" strokeLinecap="round"/>
          </svg>
        </button>
      </div>
    </div>
  )
}
