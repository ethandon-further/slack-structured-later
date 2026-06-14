import type { Message } from '../types'

type Props = {
  message: Message
}

export default function ChatMessage({ message }: Props) {
  return (
    <div className="flex items-start gap-3 px-5 py-2 hover:bg-gray-50">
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
    </div>
  )
}
