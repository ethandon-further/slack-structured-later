import { SortableContext, verticalListSortingStrategy } from '@dnd-kit/sortable'
import MessageCard from './MessageCard'
import type { Message, Tab } from '../types'

type Props = {
  messages: Message[]
  tabs: Tab[]
  activeTab?: Tab
  onMove: (messageId: string, tabId: string) => void
  onRemove: (messageId: string) => void
}

export default function MessageList({ messages, tabs, activeTab, onMove, onRemove }: Props) {
  if (messages.length === 0) {
    const tabLabel = activeTab?.label ?? 'this tab'
    return (
      <div className="flex flex-col items-center justify-center py-20 px-6 text-center">
        <div className="w-14 h-14 rounded-full bg-[#f8f8f8] border border-gray-200 flex items-center justify-center mb-4">
          <svg width="26" height="26" viewBox="0 0 16 16" fill="currentColor" className="text-[#868686]" aria-hidden="true">
            <path d="M8 1.5a6.5 6.5 0 1 0 0 13 6.5 6.5 0 0 0 0-13zM8 4a.75.75 0 0 1 .75.75v3l2 1.2a.75.75 0 1 1-.77 1.29l-2.36-1.42A.75.75 0 0 1 7.25 8V4.75A.75.75 0 0 1 8 4z" />
          </svg>
        </div>
        <p className="text-[#1d1c1d] text-[15px] font-bold mb-1">
          {activeTab?.isDefault ? 'Nothing saved yet' : `“${tabLabel}” is empty`}
        </p>
        <p className="text-[#616061] text-sm max-w-xs">
          {activeTab?.isDefault
            ? 'Messages you save for later will show up here, ready to organize into tabs.'
            : `Drag saved messages into this tab to keep your ${tabLabel} work in one place.`}
        </p>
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
