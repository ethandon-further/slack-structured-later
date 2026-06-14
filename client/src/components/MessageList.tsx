import MessageCard from './MessageCard'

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

type Props = { messages: Message[] }

export default function MessageList({ messages }: Props) {
  if (messages.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-16 text-center">
        <p className="text-[#616061] text-sm">No messages in this tab</p>
      </div>
    )
  }

  return (
    <div className="divide-y divide-gray-100">
      {messages.map(message => (
        <MessageCard key={message.id} message={message} />
      ))}
    </div>
  )
}
