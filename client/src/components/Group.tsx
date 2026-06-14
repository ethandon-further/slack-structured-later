import { useEffect, useRef, useState } from 'react'
import { useDroppable } from '@dnd-kit/core'
import { SortableContext, useSortable, verticalListSortingStrategy } from '@dnd-kit/sortable'
import { CSS } from '@dnd-kit/utilities'
import { DROP_PREFIX } from '../lib/tree'
import MessageCard from './MessageCard'
import type { Group as GroupType, Message, Tab } from '../types'

type Props = {
  group: GroupType
  members: Message[]
  tabs: Tab[]
  groups: GroupType[]
  collapsed: boolean
  onToggleCollapse: (id: string) => void
  onRenameGroup: (id: string, label: string) => void
  onDeleteGroup: (id: string) => void
  onMove: (messageId: string, tabId: string) => void
  onMoveToGroup: (messageId: string, groupId: string | null) => void
  onRemove: (messageId: string) => void
}

export default function Group({
  group, members, tabs, groups, collapsed, onToggleCollapse,
  onRenameGroup, onDeleteGroup, onMove, onMoveToGroup, onRemove,
}: Props) {
  const [editing, setEditing] = useState(false)
  const [pendingLabel, setPendingLabel] = useState(group.label)
  const editRef = useRef<HTMLInputElement>(null)

  const { attributes, listeners, setNodeRef, setActivatorNodeRef, transform, transition, isDragging } = useSortable({
    id: group.id,
    data: { type: 'group' },
  })
  // The whole group body accepts dropped messages, even when empty.
  const { setNodeRef: setDropRef, isOver } = useDroppable({ id: `${DROP_PREFIX}${group.id}` })

  useEffect(() => {
    if (editing) editRef.current?.select()
  }, [editing])

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isDragging ? 0.4 : 1,
  }

  function commitRename() {
    if (pendingLabel.trim() && pendingLabel.trim() !== group.label) onRenameGroup(group.id, pendingLabel.trim())
    else setPendingLabel(group.label)
    setEditing(false)
  }

  return (
    <div ref={setNodeRef} style={style} className="my-1">
      <div className="group/header flex items-center gap-1.5 px-2 py-1.5 rounded-md bg-[#f5f3f6] border border-[#e8e3ec]">
        <button
          ref={setActivatorNodeRef}
          {...attributes}
          {...listeners}
          className="flex-shrink-0 px-0.5 text-[#9e9fa0] hover:text-[#1d1c1d] opacity-0 group-hover/header:opacity-100 cursor-grab active:cursor-grabbing touch-none"
          title="Drag to reorder or move to another tab"
          aria-label="Drag group"
        >
          <svg width="12" height="16" viewBox="0 0 12 16" fill="currentColor" aria-hidden="true">
            <circle cx="4" cy="3" r="1.3" /><circle cx="8" cy="3" r="1.3" />
            <circle cx="4" cy="8" r="1.3" /><circle cx="8" cy="8" r="1.3" />
            <circle cx="4" cy="13" r="1.3" /><circle cx="8" cy="13" r="1.3" />
          </svg>
        </button>

        <button
          onClick={() => onToggleCollapse(group.id)}
          className="flex-shrink-0 p-0.5 text-[#616061] hover:text-[#1d1c1d]"
          title={collapsed ? 'Expand group' : 'Collapse group'}
          aria-expanded={!collapsed}
        >
          <svg
            width="12" height="12" viewBox="0 0 16 16" fill="currentColor" aria-hidden="true"
            className={`transition-transform ${collapsed ? '-rotate-90' : ''}`}
          >
            <path d="M4 6l4 4 4-4z" />
          </svg>
        </button>

        {editing ? (
          <input
            ref={editRef}
            value={pendingLabel}
            onChange={e => setPendingLabel(e.target.value)}
            onBlur={commitRename}
            onKeyDown={e => {
              if (e.key === 'Enter') commitRename()
              if (e.key === 'Escape') { setPendingLabel(group.label); setEditing(false) }
            }}
            className="flex-1 min-w-0 px-1 py-0.5 text-sm font-bold bg-white border border-[#1264a3] rounded text-[#1d1c1d] outline-none"
          />
        ) : (
          <button
            onClick={() => onToggleCollapse(group.id)}
            onDoubleClick={() => { setPendingLabel(group.label); setEditing(true) }}
            className="flex items-center gap-1.5 text-sm font-bold text-[#1d1c1d] min-w-0"
            title="Double-click to rename"
          >
            <span className="truncate">{group.label}</span>
            <span className="font-normal text-xs text-[#868686]">{members.length}</span>
          </button>
        )}

        {!editing && (
          <div className="ml-auto flex items-center gap-0.5 opacity-0 group-hover/header:opacity-100 transition-opacity">
            <button
              onClick={() => { setPendingLabel(group.label); setEditing(true) }}
              className="p-1 rounded hover:bg-black/5 text-[#616061] hover:text-[#1d1c1d]"
              title="Rename group"
            >
              <svg width="13" height="13" viewBox="0 0 16 16" fill="currentColor" aria-hidden="true">
                <path d="M11.3 1.7a1 1 0 0 1 1.4 0l1.6 1.6a1 1 0 0 1 0 1.4l-8 8a1 1 0 0 1-.46.26l-3 .8a.5.5 0 0 1-.6-.6l.8-3a1 1 0 0 1 .26-.46l8-8z" />
              </svg>
            </button>
            <button
              onClick={() => onDeleteGroup(group.id)}
              className="p-1 rounded hover:bg-black/5 text-[#9e9fa0] hover:text-red-600 text-sm leading-none"
              title="Delete group (messages move out)"
            >
              ×
            </button>
          </div>
        )}
      </div>

      <div className={`grid transition-[grid-template-rows] duration-200 ease-out ${collapsed ? 'grid-rows-[0fr]' : 'grid-rows-[1fr]'}`}>
        <div className="overflow-hidden">
          <div
            ref={setDropRef}
            className={`ml-3 pl-2 border-l-2 ${isOver ? 'border-[#4a154b] bg-[#4a154b]/[0.03]' : 'border-[#e8e3ec]'} rounded-bl-md transition-colors`}
          >
            <SortableContext items={members.map(m => m.id)} strategy={verticalListSortingStrategy}>
              {members.length > 0 ? (
                <div className="divide-y divide-gray-100">
                  {members.map(message => (
                    <MessageCard
                      key={message.id}
                      message={message}
                      tabs={tabs}
                      groups={groups}
                      onMove={onMove}
                      onMoveToGroup={onMoveToGroup}
                      onRemove={onRemove}
                    />
                  ))}
                </div>
              ) : (
                <p className="px-4 py-3 text-xs text-[#868686] italic">Drag messages here, or use a message’s menu to add them.</p>
              )}
            </SortableContext>
          </div>
        </div>
      </div>
    </div>
  )
}
