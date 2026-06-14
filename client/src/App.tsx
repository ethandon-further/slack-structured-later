import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import {
  DndContext,
  DragOverlay,
  PointerSensor,
  KeyboardSensor,
  useSensor,
  useSensors,
  closestCenter,
  pointerWithin,
  rectIntersection,
  getFirstCollision,
  type CollisionDetection,
  type DragStartEvent,
  type DragOverEvent,
  type DragEndEvent,
} from '@dnd-kit/core'
import { arrayMove, sortableKeyboardCoordinates } from '@dnd-kit/sortable'
import { useLaterData } from './hooks/useLaterData'
import type { Message } from './types'
import {
  buildTree, containerForOver, findMessageContainer, moveMessageBetween, rootIndexForOver,
  ROOT, DROP_PREFIX, TAB_PREFIX, type Tree,
} from './lib/tree'
import TabBar from './components/TabBar'
import MessageList from './components/MessageList'
import MessageCardPreview from './components/MessageCardPreview'
import GroupPreview from './components/GroupPreview'
import ChannelView from './components/ChannelView'
import About from './components/About'

function App() {
  const {
    tabs, groups, messages, activeTabId, loading, error,
    setActiveTabId, createTab, renameTab, deleteTab,
    createGroup, renameGroup, deleteGroup, moveGroupToTab,
    moveMessage, moveToGroup, reorder, removeMessage, reseed,
  } = useLaterData()

  // Wipe all session changes back to the seed, after confirming — the reset is
  // not reversible.
  function handleReset() {
    if (window.confirm('Reset the demo? This discards all your changes and restores the original saved messages and tabs.')) {
      reseed()
    }
  }

  const [view, setView] = useState<'later' | 'home' | 'about'>('about')
  const [activeChannel, setActiveChannel] = useState('general')
  const [draggingId, setDraggingId] = useState<string | null>(null)
  const [dragTree, setDragTree] = useState<Tree | null>(null)
  const [collapsedIds, setCollapsedIds] = useState<Set<string>>(new Set())
  const recentlyMoved = useRef(false)
  const lastOverId = useRef<string | null>(null)

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 8 } }),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates }),
  )

  const channels = [...new Set(messages.map(m => m.channel))]
  const channelMessages = messages.filter(m => m.channel === activeChannel)
  const defaultTab = useMemo(() => tabs.find(t => t.isDefault) ?? tabs[0], [tabs])

  // Toggle a channel message in/out of Later. Saving lands it in the default
  // tab; saving again removes it — mirroring Slack's bookmark behavior.
  function handleToggleSave(message: Message) {
    if ((message.tabId ?? null) !== null) {
      removeMessage(message.id)
    } else if (defaultTab) {
      moveMessage(message.id, defaultTab.id)
    }
  }

  const messagesById = useMemo(() => Object.fromEntries(messages.map(m => [m.id, m])), [messages])
  const activeGroups = useMemo(() => groups.filter(g => g.tabId === activeTabId), [groups, activeTabId])
  const baseTree = useMemo<Tree>(
    () => (activeTabId ? buildTree(messages, groups, activeTabId) : { root: [], members: {} }),
    [messages, groups, activeTabId],
  )
  const displayTree = dragTree ?? baseTree

  const isGroupId = useCallback((id: string) => groups.some(g => g.id === id), [groups])
  const draggingGroup = draggingId ? groups.find(g => g.id === draggingId) ?? null : null
  const draggingMessage = draggingId && !draggingGroup ? messagesById[draggingId] ?? null : null

  useEffect(() => {
    requestAnimationFrame(() => { recentlyMoved.current = false })
  })

  function onToggleCollapse(id: string) {
    setCollapsedIds(prev => {
      const next = new Set(prev)
      next.has(id) ? next.delete(id) : next.add(id)
      return next
    })
  }

  // Drop stale collapse state so a future group reusing this slug id doesn't
  // inherit it.
  function handleDeleteGroup(id: string) {
    setCollapsedIds(prev => {
      if (!prev.has(id)) return prev
      const next = new Set(prev)
      next.delete(id)
      return next
    })
    deleteGroup(id)
  }

  // Tab drops win when the pointer is over them; otherwise route within the
  // nested lists, retargeting group containers to their closest member.
  const collisionDetection: CollisionDetection = useCallback(args => {
    const pointer = pointerWithin(args)
    const tabHit = pointer.find(c => String(c.id).startsWith(TAB_PREFIX))
    if (tabHit) return [tabHit]

    const intersections = pointer.length ? pointer : rectIntersection(args)
    let overId = getFirstCollision(intersections, 'id')

    if (overId != null) {
      const activeIsGroup = isGroupId(String(args.active.id))
      const idStr = String(overId)
      const containerId = idStr.startsWith(DROP_PREFIX) ? idStr.slice(DROP_PREFIX.length) : idStr
      if (!activeIsGroup && displayTree.members[containerId]?.length) {
        const memberIds = displayTree.members[containerId]
        const closest = closestCenter({
          ...args,
          droppableContainers: args.droppableContainers.filter(c => memberIds.includes(String(c.id))),
        })[0]
        if (closest) overId = closest.id
      }
      lastOverId.current = String(overId)
      return [{ id: overId }]
    }

    // After a cross-container move, fall back to the last target to avoid flicker.
    if (recentlyMoved.current) overId = lastOverId.current
    return overId != null ? [{ id: overId }] : []
  }, [displayTree, isGroupId])

  function handleDragStart(event: DragStartEvent) {
    setDraggingId(String(event.active.id))
    setDragTree(baseTree)
  }

  function handleDragOver(event: DragOverEvent) {
    const { active, over } = event
    if (!over) return
    const activeId = String(active.id)
    const overId = String(over.id)
    // Only messages transfer between containers; groups only reorder in root.
    if (isGroupId(activeId) || overId.startsWith(TAB_PREFIX)) return

    setDragTree(prev => {
      const tree = prev ?? baseTree
      const from = findMessageContainer(tree, activeId)
      const to = containerForOver(tree, overId)
      if (!from || !to || from === to) return tree
      recentlyMoved.current = true
      return moveMessageBetween(tree, activeId, from, to, overId)
    })
  }

  function handleDragEnd(event: DragEndEvent) {
    const { active, over } = event
    const activeId = String(active.id)
    const tree = dragTree ?? baseTree
    const cleanup = () => { setDraggingId(null); setDragTree(null) }

    if (!over || !activeTabId) return cleanup()
    const overId = String(over.id)
    const isGroup = isGroupId(activeId)

    // Drop onto a tab header — move the message or the whole group across tabs.
    if (overId.startsWith(TAB_PREFIX)) {
      const targetTabId = overId.slice(TAB_PREFIX.length)
      if (targetTabId !== activeTabId) {
        isGroup ? moveGroupToTab(activeId, targetTabId) : moveMessage(activeId, targetTabId)
      }
      return cleanup()
    }

    if (isGroup) {
      const fromIdx = tree.root.findIndex(it => it.id === activeId)
      const toIdx = rootIndexForOver(tree, overId)
      if (fromIdx !== -1 && toIdx !== -1 && fromIdx !== toIdx) {
        const newRoot = arrayMove(tree.root, fromIdx, toIdx)
        reorder(newRoot.map(it => ({ kind: it.kind, id: it.id })))
      }
      return cleanup()
    }

    // Message: persist its final container membership and ordering.
    const found = findMessageContainer(tree, activeId)
    if (!found) return cleanup()
    const container: string = found

    const newGroupId = container === ROOT ? null : container
    const originalGroupId = messagesById[activeId]?.groupId ?? null
    const membershipChanged = originalGroupId !== newGroupId
    const source = originalGroupId === null ? ROOT : originalGroupId

    const applyMove = (ids: string[]) => {
      const from = ids.indexOf(activeId)
      if (from === -1) return ids
      let to = ids.indexOf(overId)
      if (to === -1) to = from
      return arrayMove(ids, from, to)
    }
    const rootItems = (ids: string[]) => ids.map(id => ({ kind: isGroupId(id) ? 'group' as const : 'message' as const, id }))

    async function commit() {
      if (membershipChanged) await moveToGroup(activeId, newGroupId)

      if (container === ROOT) {
        await reorder(rootItems(applyMove(tree.root.map(it => it.id))))
      } else {
        await reorder(applyMove(tree.members[container]).map(id => ({ kind: 'message' as const, id })))
      }

      // The source container lost the message — renumber it too.
      if (membershipChanged && source !== container) {
        if (source === ROOT) await reorder(rootItems(tree.root.map(it => it.id)))
        else if (tree.members[source]) await reorder(tree.members[source].map(id => ({ kind: 'message' as const, id })))
      }
    }
    commit()
    cleanup()
  }

  return (
    <div className="flex h-screen bg-white font-sans">
      {/* Global nav rail */}
      <nav className="w-[70px] bg-[#350d36] flex flex-col items-center py-3 gap-4 flex-shrink-0">
        <div className="w-10 h-10 rounded-xl bg-[#4a154b] flex items-center justify-center text-white text-sm font-black border border-[#cfc3d0]/30">
          TTG
        </div>
        <div className="flex flex-col items-center gap-3 mt-2">
          <button
            onClick={() => setView('home')}
            className={`flex flex-col items-center gap-1 ${view === 'home' ? 'text-white' : 'text-[#cfc3d0] hover:text-white'}`}
            title="Home"
          >
            <span className={`w-9 h-9 rounded-lg flex items-center justify-center ${view === 'home' ? 'bg-white/20' : 'bg-[#522653]/40'}`}>
              <svg width="18" height="18" viewBox="0 0 16 16" fill="currentColor" aria-hidden="true">
                <path d="M8 1.5 1.5 6.5V14a.5.5 0 0 0 .5.5h4V10h4v4.5h4a.5.5 0 0 0 .5-.5V6.5L8 1.5z"/>
              </svg>
            </span>
            <span className="text-[10px] font-bold">Home</span>
          </button>
          <button
            onClick={() => setView('later')}
            className={`flex flex-col items-center gap-1 ${view === 'later' ? 'text-white' : 'text-[#cfc3d0] hover:text-white'}`}
            title="Later"
          >
            <span className={`w-9 h-9 rounded-lg flex items-center justify-center ${view === 'later' ? 'bg-white/20' : 'bg-[#522653]/40'}`}>
              <svg width="18" height="18" viewBox="0 0 16 16" fill="currentColor" aria-hidden="true">
                <path d="M8 1.5a6.5 6.5 0 1 0 0 13 6.5 6.5 0 0 0 0-13zM8 4a.75.75 0 0 1 .75.75v3l2 1.2a.75.75 0 1 1-.77 1.29l-2.36-1.42A.75.75 0 0 1 7.25 8V4.75A.75.75 0 0 1 8 4z"/>
              </svg>
            </span>
            <span className="text-[10px] font-bold">Later</span>
          </button>
        </div>

        {/* Reset demo + About — pinned to the bottom of the rail */}
        <button
          onClick={handleReset}
          className="mt-auto flex flex-col items-center gap-1 text-[#cfc3d0] hover:text-white"
          title="Restore the demo to its original state"
        >
          <span className="w-9 h-9 rounded-lg flex items-center justify-center bg-[#522653]/40">
            <svg width="18" height="18" viewBox="0 0 16 16" fill="currentColor" aria-hidden="true">
              <path d="M8 3V1L5 4l3 3V5a3 3 0 1 1-3 3H3.5a4.5 4.5 0 1 0 4.5-4.5z"/>
            </svg>
          </span>
          <span className="text-[10px] font-bold">Reset</span>
        </button>

        <button
          onClick={() => setView('about')}
          className={`flex flex-col items-center gap-1 ${view === 'about' ? 'text-white' : 'text-[#cfc3d0] hover:text-white'}`}
          title="About this design"
        >
          <span className={`w-9 h-9 rounded-lg flex items-center justify-center ${view === 'about' ? 'bg-white/20' : 'bg-[#522653]/40'}`}>
            <svg width="18" height="18" viewBox="0 0 16 16" fill="currentColor" aria-hidden="true">
              <path d="M8 1.5a6.5 6.5 0 1 0 0 13 6.5 6.5 0 0 0 0-13zM8 4.25a.9.9 0 1 1 0 1.8.9.9 0 0 1 0-1.8zM7.25 7.25h1.5v4.25h-1.5V7.25z"/>
            </svg>
          </span>
          <span className="text-[10px] font-bold">About</span>
        </button>
      </nav>

      {/* Channel sidebar — only shown on the Home/chat surface, like Slack */}
      {view === 'home' && (
      <aside className="w-64 bg-[#3f0e40] flex flex-col flex-shrink-0">
        <div className="px-4 py-3 border-b border-[#522653]">
          <button className="flex items-center gap-1.5 text-white font-black text-lg hover:bg-[#522653] rounded px-1 -mx-1">
            TTG
            <svg width="14" height="14" viewBox="0 0 16 16" fill="currentColor" aria-hidden="true">
              <path d="M4 6l4 4 4-4z"/>
            </svg>
          </button>
        </div>
        <nav className="flex-1 px-2 py-3">
          <p className="px-3 pb-1 text-xs font-bold text-[#cfc3d0]/70 uppercase tracking-wide">Channels</p>
          {channels.map(channel => {
            const isActive = view === 'home' && channel === activeChannel
            return (
              <button
                key={channel}
                onClick={() => { setActiveChannel(channel); setView('home') }}
                className={`w-full text-left px-3 py-1.5 rounded text-sm ${
                  isActive ? 'bg-[#1164a3] text-white' : 'text-[#cfc3d0] hover:bg-[#522653]'
                }`}
              >
                # {channel}
              </button>
            )
          })}
        </nav>
        <div className="px-4 py-3 border-t border-[#522653]">
          <div className="flex items-center gap-2">
            <div className="w-7 h-7 rounded bg-[#cfc3d0] flex items-center justify-center text-xs font-bold text-[#3f0e40]">
              ED
            </div>
            <span className="text-white text-sm font-medium">Ethan Don</span>
          </div>
        </div>
      </aside>
      )}

      {/* Main panel */}
      <main className="flex-1 flex flex-col overflow-hidden">
        {view !== 'about' && loading && (
          <div className="flex-1 flex items-center justify-center text-[#616061] text-sm">
            Loading…
          </div>
        )}

        {view !== 'about' && error && (
          <div className="flex-1 flex items-center justify-center text-red-600 text-sm">
            Could not connect to server
          </div>
        )}

        {view === 'about' && <About />}

        {!loading && !error && view === 'home' && (
          <ChannelView channel={activeChannel} messages={channelMessages} onToggleSave={handleToggleSave} />
        )}

        {!loading && !error && view === 'later' && activeTabId && (
          <DndContext
            sensors={sensors}
            collisionDetection={collisionDetection}
            onDragStart={handleDragStart}
            onDragOver={handleDragOver}
            onDragEnd={handleDragEnd}
            onDragCancel={() => { setDraggingId(null); setDragTree(null) }}
          >
            <header className="px-6 py-3 border-b border-gray-200 flex items-center gap-2">
              <svg width="18" height="18" viewBox="0 0 16 16" fill="currentColor" className="text-[#1d1c1d]" aria-hidden="true">
                <path d="M8 1.5a6.5 6.5 0 1 0 0 13 6.5 6.5 0 0 0 0-13zM8 4a.75.75 0 0 1 .75.75v3l2 1.2a.75.75 0 1 1-.77 1.29l-2.36-1.42A.75.75 0 0 1 7.25 8V4.75A.75.75 0 0 1 8 4z"/>
              </svg>
              <span className="text-lg font-black text-[#1d1c1d]">Later</span>
            </header>
            <TabBar tabs={tabs} activeId={activeTabId} onSelect={setActiveTabId} onCreateTab={createTab} onRenameTab={renameTab} onDeleteTab={deleteTab} />
            <div className="flex-1 overflow-y-auto px-2 py-2">
              <MessageList
                key={activeTabId}
                tree={displayTree}
                messagesById={messagesById}
                tabs={tabs}
                groups={activeGroups}
                activeTab={tabs.find(t => t.id === activeTabId)}
                collapsedIds={collapsedIds}
                onToggleCollapse={onToggleCollapse}
                onMove={moveMessage}
                onMoveToGroup={moveToGroup}
                onRemove={removeMessage}
                onRenameGroup={renameGroup}
                onDeleteGroup={handleDeleteGroup}
                onCreateGroup={label => createGroup(activeTabId, label)}
              />
            </div>
            <DragOverlay>
              {draggingGroup
                ? <GroupPreview group={draggingGroup} count={(displayTree.members[draggingGroup.id] ?? []).length} />
                : draggingMessage
                ? <MessageCardPreview message={draggingMessage} />
                : null}
            </DragOverlay>
          </DndContext>
        )}
      </main>
    </div>
  )
}

export default App
