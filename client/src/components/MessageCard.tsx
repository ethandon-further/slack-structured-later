import { useState } from 'react'
import { useSortable } from '@dnd-kit/sortable'
import { CSS } from '@dnd-kit/utilities'
import type { Group, Message, Tab } from '../types'

type Props = {
  message: Message
  tabs: Tab[]
  groups: Group[]
  onMove: (messageId: string, tabId: string) => void
  onMoveToGroup: (messageId: string, groupId: string | null) => void
  onRemove: (messageId: string) => void
}

export default function MessageCard({ message, tabs, groups, onMove, onMoveToGroup, onRemove }: Props) {
  const [showMenu, setShowMenu] = useState(false)
  const { attributes, listeners, setNodeRef, setActivatorNodeRef, transform, transition, isDragging } = useSortable({ id: message.id })

  const moveTargets = tabs.filter(t => t.id !== message.tabId)
  const groupTargets = groups.filter(g => g.tabId === (message.tabId ?? null) && g.id !== message.groupId)

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isDragging ? 0.4 : 1,
  }

  return (
    <div
      ref={setNodeRef}
      style={style}
      className="flex items-start gap-2 px-4 py-3 hover:bg-gray-50 rounded-lg group"
    >
      <button
        ref={setActivatorNodeRef}
        {...attributes}
        {...listeners}
        className="flex-shrink-0 self-stretch flex items-center px-0.5 -ml-1 text-[#9e9fa0] hover:text-[#1d1c1d] opacity-0 group-hover:opacity-100 cursor-grab active:cursor-grabbing touch-none"
        title="Drag to reorder or move to another tab"
        aria-label="Drag message"
      >
        <svg width="12" height="16" viewBox="0 0 12 16" fill="currentColor" aria-hidden="true">
          <circle cx="4" cy="3" r="1.3" /><circle cx="8" cy="3" r="1.3" />
          <circle cx="4" cy="8" r="1.3" /><circle cx="8" cy="8" r="1.3" />
          <circle cx="4" cy="13" r="1.3" /><circle cx="8" cy="13" r="1.3" />
        </svg>
      </button>
      <div className="flex-shrink-0 w-9 h-9 rounded bg-[#4a154b] text-white text-xs font-bold flex items-center justify-center">
        {message.initials}
      </div>
      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-2">
          <span className="text-sm font-semibold text-[#1d1c1d]">{message.sender}</span>
          <span className="text-xs text-[#616061]">#{message.channel}</span>
          <div className="ml-auto flex items-center gap-1.5">
            <span className="text-xs text-[#616061]">{message.timestamp}</span>
            <div className="relative">
              <button
                className={`${showMenu ? 'opacity-100' : 'opacity-0 group-hover:opacity-100'} p-1 rounded hover:bg-gray-200 text-[#616061] hover:text-[#1d1c1d]`}
                title="More actions"
                onClick={e => { e.stopPropagation(); setShowMenu(s => !s) }}
              >
                <svg width="14" height="14" viewBox="0 0 16 16" fill="currentColor" aria-hidden="true">
                  <circle cx="2" cy="8" r="1.5"/>
                  <circle cx="8" cy="8" r="1.5"/>
                  <circle cx="14" cy="8" r="1.5"/>
                </svg>
              </button>

              {showMenu && (
                <>
                  <div className="fixed inset-0 z-10" onClick={() => setShowMenu(false)} />
                  <div className="absolute top-full right-0 mt-1 bg-white border border-gray-200 rounded shadow-md min-w-[180px] z-20 py-1">
                    <p className="px-3 py-1.5 text-xs font-semibold text-[#616061] uppercase tracking-wide">Move to</p>
                    {moveTargets.map(tab => (
                      <button
                        key={tab.id}
                        className="w-full text-left px-3 py-1.5 text-sm text-[#1d1c1d] hover:bg-gray-100"
                        onClick={e => { e.stopPropagation(); onMove(message.id, tab.id); setShowMenu(false) }}
                      >
                        {tab.label}
                      </button>
                    ))}

                    {(groupTargets.length > 0 || message.groupId) && (
                      <>
                        <div className="my-1 border-t border-gray-100" />
                        <p className="px-3 py-1.5 text-xs font-semibold text-[#616061] uppercase tracking-wide">Group</p>
                        {groupTargets.map(group => (
                          <button
                            key={group.id}
                            className="w-full text-left px-3 py-1.5 text-sm text-[#1d1c1d] hover:bg-gray-100"
                            onClick={e => { e.stopPropagation(); onMoveToGroup(message.id, group.id); setShowMenu(false) }}
                          >
                            Add to {group.label}
                          </button>
                        ))}
                        {message.groupId && (
                          <button
                            className="w-full text-left px-3 py-1.5 text-sm text-[#1d1c1d] hover:bg-gray-100"
                            onClick={e => { e.stopPropagation(); onMoveToGroup(message.id, null); setShowMenu(false) }}
                          >
                            Remove from group
                          </button>
                        )}
                      </>
                    )}

                    <div className="my-1 border-t border-gray-100" />
                    <button
                      className="w-full text-left px-3 py-1.5 text-sm text-red-600 hover:bg-gray-100"
                      onClick={e => { e.stopPropagation(); onRemove(message.id); setShowMenu(false) }}
                    >
                      Remove from Later
                    </button>
                  </div>
                </>
              )}
            </div>
          </div>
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
    </div>
  )
}
