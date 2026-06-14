import type { Message } from '../types'

type Props = {
  message: Message
  saved: boolean
  onToggleSave: (message: Message) => void
}

export default function ChatMessage({ message, saved, onToggleSave }: Props) {
  return (
    <div className="group relative flex items-start gap-3 px-5 py-2 hover:bg-gray-50">
      <div className="flex-shrink-0 w-9 h-9 rounded bg-[#4a154b] text-white text-xs font-bold flex items-center justify-center">
        {message.initials}
      </div>
      <div className="flex-1 min-w-0">
        <div className="flex items-baseline gap-2">
          <span className="text-sm font-bold text-[#1d1c1d]">{message.sender}</span>
          <span className="text-xs text-[#616061]">{message.timestamp}</span>
        </div>
        <p className="text-sm text-[#1d1c1d] mt-0.5">{message.preview}</p>
        {message.threadCount > 0 && (
          <span className="text-xs text-[#1264a3] mt-1 inline-flex items-center gap-1">
            <svg width="12" height="12" viewBox="0 0 16 16" fill="currentColor" aria-hidden="true">
              <path d="M2 2h12a1 1 0 0 1 1 1v7a1 1 0 0 1-1 1H9l-3 3v-3H2a1 1 0 0 1-1-1V3a1 1 0 0 1 1-1z"/>
            </svg>
            {message.threadCount} {message.threadCount === 1 ? 'reply' : 'replies'}
          </span>
        )}
      </div>

      <button
        onClick={() => onToggleSave(message)}
        title={saved ? 'Remove from Later' : 'Save for later'}
        aria-label={saved ? 'Remove from Later' : 'Save for later'}
        aria-pressed={saved}
        className={`flex-shrink-0 self-center inline-flex items-center gap-1.5 px-2 py-1 rounded text-xs font-bold border transition ${
          saved
            ? 'border-[#1264a3]/30 text-[#1264a3] bg-[#1264a3]/10'
            : 'border-gray-300 text-[#616061] bg-white hover:bg-gray-100 opacity-0 group-hover:opacity-100 focus-visible:opacity-100'
        }`}
      >
        <svg
          width="13"
          height="13"
          viewBox="0 0 16 16"
          fill={saved ? 'currentColor' : 'none'}
          stroke="currentColor"
          strokeWidth="1.5"
          aria-hidden="true"
        >
          <path d="M4 2.5h8a.5.5 0 0 1 .5.5v10.5l-4.5-2.75L3.5 13.5V3a.5.5 0 0 1 .5-.5z" strokeLinejoin="round"/>
        </svg>
        {saved ? 'Saved' : 'Save for later'}
      </button>
    </div>
  )
}
