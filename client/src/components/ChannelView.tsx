import type { Message } from '../types'
import ChatMessage from './ChatMessage'

type Props = {
  channel: string
  messages: Message[]
  onToggleSave: (message: Message) => void
}

export default function ChannelView({ channel, messages, onToggleSave }: Props) {
  return (
    <>
      <header className="px-5 py-3 border-b border-gray-200">
        <div className="flex items-center gap-1.5">
          <span className="text-[#616061] text-lg font-bold">#</span>
          <span className="text-lg font-black text-[#1d1c1d]">{channel}</span>
        </div>
        <p className="text-xs text-[#616061] mt-0.5">
          {messages.length} {messages.length === 1 ? 'message' : 'messages'}
        </p>
      </header>

      <div className="flex-1 overflow-y-auto py-3">
        {messages.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-16 text-center">
            <p className="text-[#616061] text-sm">No messages in #{channel} yet</p>
          </div>
        ) : (
          messages.map(message => (
            <ChatMessage
              key={message.id}
              message={message}
              saved={(message.tabId ?? null) !== null}
              onToggleSave={onToggleSave}
            />
          ))
        )}
      </div>

      <div className="px-5 py-3 border-t border-gray-200">
        <input
          disabled
          placeholder={`Message #${channel}`}
          className="w-full px-3 py-2 text-sm border border-gray-300 rounded-lg bg-gray-50 text-[#1d1c1d] placeholder-[#9e9fa0] cursor-not-allowed"
        />
      </div>
    </>
  )
}
