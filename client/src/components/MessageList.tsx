import { useEffect, useRef, useState } from 'react'
import { useDroppable } from '@dnd-kit/core'
import { SortableContext, verticalListSortingStrategy } from '@dnd-kit/sortable'
import MessageCard from './MessageCard'
import Group from './Group'
import { ROOT, type Tree } from '../lib/tree'
import type { Group as GroupType, Message, Tab } from '../types'

type Props = {
  tree: Tree
  messagesById: Record<string, Message>
  tabs: Tab[]
  groups: GroupType[]
  activeTab?: Tab
  collapsedIds: Set<string>
  onToggleCollapse: (id: string) => void
  onMove: (messageId: string, tabId: string) => void
  onMoveToGroup: (messageId: string, groupId: string | null) => void
  onRemove: (messageId: string) => void
  onRenameGroup: (id: string, label: string) => void
  onDeleteGroup: (id: string) => void
  onCreateGroup: (label: string) => void
}

export default function MessageList({
  tree, messagesById, tabs, groups, activeTab, collapsedIds, onToggleCollapse,
  onMove, onMoveToGroup, onRemove, onRenameGroup, onDeleteGroup, onCreateGroup,
}: Props) {
  const { setNodeRef } = useDroppable({ id: ROOT })
  const [creating, setCreating] = useState(false)
  const [newLabel, setNewLabel] = useState('')
  const createRef = useRef<HTMLInputElement>(null)
  const groupsById = Object.fromEntries(groups.map(g => [g.id, g]))

  useEffect(() => {
    if (creating) createRef.current?.focus()
  }, [creating])

  function commitCreate() {
    if (newLabel.trim()) onCreateGroup(newLabel.trim())
    setCreating(false)
    setNewLabel('')
  }

  const isEmpty = tree.root.length === 0

  return (
    <div ref={setNodeRef} className="min-h-full motion-safe:animate-fade-in">
      {isEmpty ? (
        <div className="flex flex-col items-center justify-center py-20 px-6 text-center">
          <div className="w-14 h-14 rounded-full bg-[#f8f8f8] border border-gray-200 flex items-center justify-center mb-4">
            <svg width="26" height="26" viewBox="0 0 16 16" fill="currentColor" className="text-[#868686]" aria-hidden="true">
              <path d="M8 1.5a6.5 6.5 0 1 0 0 13 6.5 6.5 0 0 0 0-13zM8 4a.75.75 0 0 1 .75.75v3l2 1.2a.75.75 0 1 1-.77 1.29l-2.36-1.42A.75.75 0 0 1 7.25 8V4.75A.75.75 0 0 1 8 4z" />
            </svg>
          </div>
          <p className="text-[#1d1c1d] text-[15px] font-bold mb-1">
            {activeTab?.isDefault ? 'Nothing saved yet' : `“${activeTab?.label ?? 'this tab'}” is empty`}
          </p>
          <p className="text-[#616061] text-sm max-w-xs">
            {activeTab?.isDefault
              ? 'Messages you save for later will show up here, ready to organize into tabs and groups.'
              : `Drag saved messages into this tab to keep your ${activeTab?.label ?? ''} work in one place.`}
          </p>
        </div>
      ) : (
        <SortableContext items={tree.root.map(it => it.id)} strategy={verticalListSortingStrategy}>
          <div className="divide-y divide-gray-100">
            {tree.root.map(item =>
              item.kind === 'group' ? (
                <Group
                  key={item.id}
                  group={groupsById[item.id]}
                  members={(tree.members[item.id] ?? []).map(id => messagesById[id]).filter(Boolean)}
                  tabs={tabs}
                  groups={groups}
                  collapsed={collapsedIds.has(item.id)}
                  onToggleCollapse={onToggleCollapse}
                  onRenameGroup={onRenameGroup}
                  onDeleteGroup={onDeleteGroup}
                  onMove={onMove}
                  onMoveToGroup={onMoveToGroup}
                  onRemove={onRemove}
                />
              ) : (
                messagesById[item.id] && (
                  <MessageCard
                    key={item.id}
                    message={messagesById[item.id]}
                    tabs={tabs}
                    groups={groups}
                    onMove={onMove}
                    onMoveToGroup={onMoveToGroup}
                    onRemove={onRemove}
                  />
                )
              )
            )}
          </div>
        </SortableContext>
      )}

      <div className="px-2 py-3">
        {creating ? (
          <input
            ref={createRef}
            value={newLabel}
            onChange={e => setNewLabel(e.target.value)}
            onBlur={commitCreate}
            onKeyDown={e => {
              if (e.key === 'Enter') commitCreate()
              if (e.key === 'Escape') { setCreating(false); setNewLabel('') }
            }}
            placeholder="Group name…"
            className="px-2 py-1 text-sm font-medium bg-white border border-[#1264a3] rounded text-[#1d1c1d] placeholder-[#9e9fa0] outline-none w-48"
          />
        ) : (
          <button
            onClick={() => setCreating(true)}
            className="inline-flex items-center gap-1 px-2 py-1 text-sm text-[#616061] hover:text-[#1d1c1d] hover:bg-gray-100 rounded"
          >
            <span className="text-base leading-none">+</span> New group
          </button>
        )}
      </div>
    </div>
  )
}
