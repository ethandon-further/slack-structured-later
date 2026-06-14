import { SortableContext, verticalListSortingStrategy } from '@dnd-kit/sortable'
import MessageCard from './MessageCard'
import type { Message, Tab } from '../types'

type Props = {
  messages: Message[]
  tabs: Tab[]
  onMove: (messageId: string, tabId: string) => void
  onRemove: (messageId: string) => void
}

export default function MessageList({ messages, tabs, onMove, onRemove }: Props) {
  if (messages.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-16 text-center">
        <p className="text-[#616061] text-sm">No messages in this tab</p>
      </div>
    )
  }

  return (
    <SortableContext items={messages.map(m => m.id)} strategy={verticalListSortingStrategy}>
      <div className="divide-y divide-gray-100">
        {messages.map(message => (
          <MessageCard key={message.id} message={message} tabs={tabs} onMove={onMove} onRemove={onRemove} />
        ))}
      </div>
    </SortableContext>
  )
}
