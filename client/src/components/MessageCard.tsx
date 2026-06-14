type Message = {
  id: string
  tabId?: string | null
  sender: string
  initials: string
  channel: string
  preview: string
  timestamp: string
  threadCount: number
}

type Props = { message: Message }

export default function MessageCard({ message }: Props) {
  return (
    <div className="flex items-start gap-3 px-4 py-3 hover:bg-gray-50 rounded-lg cursor-pointer group">
      <div className="flex-shrink-0 w-9 h-9 rounded bg-[#4a154b] text-white text-xs font-bold flex items-center justify-center">
        {message.initials}
      </div>
      <div className="flex-1 min-w-0">
        <div className="flex items-baseline gap-2">
          <span className="text-sm font-semibold text-[#1d1c1d]">{message.sender}</span>
          <span className="text-xs text-[#616061]">#{message.channel}</span>
          <span className="text-xs text-[#616061] ml-auto">{message.timestamp}</span>
        </div>
        <p className="text-sm text-[#1d1c1d] mt-0.5 truncate">{message.preview}</p>
        {message.threadCount > 0 && (
          <span className="text-xs text-[#1264a3] mt-1 inline-block">
            {message.threadCount} {message.threadCount === 1 ? 'reply' : 'replies'}
          </span>
        )}
      </div>
    </div>
  )
}
