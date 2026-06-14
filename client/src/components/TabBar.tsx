import { useEffect, useRef, useState } from 'react'
import { useDroppable } from '@dnd-kit/core'
import type { Tab } from '../types'

function DroppableTab({ id, isActive, children }: { id: string; isActive: boolean; children: React.ReactNode }) {
  const { setNodeRef, isOver } = useDroppable({ id: `tab:${id}` })
  return (
    <div
      ref={setNodeRef}
      className={`group relative flex items-center transition-colors rounded-t ${
        isActive ? '-mb-px border-b-2 border-[#4a154b]' : ''
      } ${isOver ? 'bg-[#4a154b]/10 ring-2 ring-inset ring-[#4a154b]' : ''}`}
    >
      {children}
    </div>
  )
}

type Props = {
  tabs: Tab[]
  activeId: string
  onSelect: (id: string) => void
  onCreateTab: (label: string) => void
  onRenameTab: (id: string, label: string) => void
  onDeleteTab: (id: string) => void
}

export default function TabBar({ tabs, activeId, onSelect, onCreateTab, onRenameTab, onDeleteTab }: Props) {
  const [editingId, setEditingId] = useState<string | null>(null)
  const [pendingLabel, setPendingLabel] = useState('')
  const [creating, setCreating] = useState(false)
  const [newLabel, setNewLabel] = useState('')
  const editRef = useRef<HTMLInputElement>(null)
  const createRef = useRef<HTMLInputElement>(null)

  useEffect(() => {
    if (editingId) editRef.current?.focus()
  }, [editingId])

  useEffect(() => {
    if (creating) createRef.current?.focus()
  }, [creating])

  function startRename(tab: Tab) {
    setEditingId(tab.id)
    setPendingLabel(tab.label)
  }

  function commitRename() {
    if (editingId && pendingLabel.trim()) {
      onRenameTab(editingId, pendingLabel.trim())
    }
    setEditingId(null)
    setPendingLabel('')
  }

  function cancelRename() {
    setEditingId(null)
    setPendingLabel('')
  }

  function commitCreate() {
    if (newLabel.trim()) {
      onCreateTab(newLabel.trim())
    }
    setCreating(false)
    setNewLabel('')
  }

  function cancelCreate() {
    setCreating(false)
    setNewLabel('')
  }

  return (
    <div className="flex items-end gap-1 px-4 border-b border-gray-200">
      {tabs.map(tab => (
        <DroppableTab key={tab.id} id={tab.id} isActive={tab.id === activeId}>
          {editingId === tab.id ? (
            <input
              ref={editRef}
              value={pendingLabel}
              onChange={e => setPendingLabel(e.target.value)}
              onBlur={commitRename}
              onKeyDown={e => {
                if (e.key === 'Enter') commitRename()
                if (e.key === 'Escape') cancelRename()
              }}
              className="px-3 py-2.5 text-sm font-medium bg-transparent text-[#1d1c1d] outline-none w-28"
            />
          ) : (
            <button
              onClick={() => onSelect(tab.id)}
              onDoubleClick={() => startRename(tab)}
              className={`px-4 py-2.5 text-sm font-medium transition-colors rounded-t ${
                tab.id === activeId
                  ? 'text-[#1d1c1d]'
                  : 'text-[#616061] hover:text-[#1d1c1d] hover:bg-gray-100'
              }`}
            >
              {tab.label}
            </button>
          )}

          {!tab.isDefault && editingId !== tab.id && (
            <button
              onClick={() => onDeleteTab(tab.id)}
              className="pr-2 text-xs leading-none text-[#9e9fa0] hover:text-[#1d1c1d] opacity-0 group-hover:opacity-100 transition-opacity"
              title="Delete tab"
            >
              ×
            </button>
          )}
        </DroppableTab>
      ))}

      {creating ? (
        <input
          ref={createRef}
          value={newLabel}
          onChange={e => setNewLabel(e.target.value)}
          onBlur={commitCreate}
          onKeyDown={e => {
            if (e.key === 'Enter') commitCreate()
            if (e.key === 'Escape') cancelCreate()
          }}
          placeholder="Tab name…"
          className="px-3 py-2.5 text-sm font-medium bg-transparent text-[#1d1c1d] placeholder-[#9e9fa0] outline-none w-28"
        />
      ) : (
        <button
          onClick={() => setCreating(true)}
          className="px-3 py-2.5 text-[#9e9fa0] hover:text-[#1d1c1d] text-lg leading-none"
          title="New tab"
        >
          +
        </button>
      )}
    </div>
  )
}
