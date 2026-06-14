import { useState } from 'react'
import {
  DndContext,
  DragOverlay,
  PointerSensor,
  KeyboardSensor,
  useSensor,
  useSensors,
  closestCenter,
  pointerWithin,
  type CollisionDetection,
  type DragStartEvent,
  type DragEndEvent,
} from '@dnd-kit/core'
import { arrayMove, sortableKeyboardCoordinates } from '@dnd-kit/sortable'
import { useLaterData } from './hooks/useLaterData'
import TabBar from './components/TabBar'
import MessageList from './components/MessageList'
import MessageCardPreview from './components/MessageCardPreview'
import ChannelView from './components/ChannelView'

const TAB_DROP_PREFIX = 'tab:'

// Prefer a tab header the pointer is directly over (so a card can be dropped
// onto a small tab target); otherwise fall back to closest-card for sorting.
const collisionDetection: CollisionDetection = args => {
  const tabHit = pointerWithin(args).find(c => String(c.id).startsWith(TAB_DROP_PREFIX))
  return tabHit ? [tabHit] : closestCenter(args)
}

function App() {
  const { tabs, messages, activeTabId, loading, error, setActiveTabId, createTab, renameTab, deleteTab, moveMessage, reorderMessages, removeMessage } = useLaterData()

  const [view, setView] = useState<'later' | 'home'>('later')
  const [activeChannel, setActiveChannel] = useState('general')
  const [draggingId, setDraggingId] = useState<string | null>(null)

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 8 } }),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates }),
  )

  const channels = [...new Set(messages.map(m => m.channel))]
  const visibleMessages = messages
    .filter(m => m.tabId === activeTabId)
    .sort((a, b) => (a.order ?? 0) - (b.order ?? 0))
  const channelMessages = messages.filter(m => m.channel === activeChannel)
  const draggingMessage = messages.find(m => m.id === draggingId) ?? null

  function handleDragStart(event: DragStartEvent) {
    setDraggingId(String(event.active.id))
  }

  function handleDragEnd(event: DragEndEvent) {
    setDraggingId(null)
    const { active, over } = event
    if (!over) return // dropped outside any target — cancel

    const activeId = String(active.id)
    const overId = String(over.id)

    if (overId.startsWith(TAB_DROP_PREFIX)) {
      const targetTabId = overId.slice(TAB_DROP_PREFIX.length)
      if (targetTabId !== activeTabId) moveMessage(activeId, targetTabId)
      return
    }

    // Otherwise we dropped over another card — reorder within the active tab.
    if (activeId === overId || !activeTabId) return
    const oldIndex = visibleMessages.findIndex(m => m.id === activeId)
    const newIndex = visibleMessages.findIndex(m => m.id === overId)
    if (oldIndex === -1 || newIndex === -1) return
    const orderedIds = arrayMove(visibleMessages, oldIndex, newIndex).map(m => m.id)
    reorderMessages(activeTabId, orderedIds)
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
        {loading && (
          <div className="flex-1 flex items-center justify-center text-[#616061] text-sm">
            Loading…
          </div>
        )}

        {error && (
          <div className="flex-1 flex items-center justify-center text-red-600 text-sm">
            Could not connect to server
          </div>
        )}

        {!loading && !error && view === 'home' && (
          <ChannelView channel={activeChannel} messages={channelMessages} />
        )}

        {!loading && !error && view === 'later' && activeTabId && (
          <DndContext
            sensors={sensors}
            collisionDetection={collisionDetection}
            onDragStart={handleDragStart}
            onDragEnd={handleDragEnd}
            onDragCancel={() => setDraggingId(null)}
          >
            <header className="px-6 py-3 border-b border-gray-200 flex items-center gap-2">
              <svg width="18" height="18" viewBox="0 0 16 16" fill="currentColor" className="text-[#1d1c1d]" aria-hidden="true">
                <path d="M8 1.5a6.5 6.5 0 1 0 0 13 6.5 6.5 0 0 0 0-13zM8 4a.75.75 0 0 1 .75.75v3l2 1.2a.75.75 0 1 1-.77 1.29l-2.36-1.42A.75.75 0 0 1 7.25 8V4.75A.75.75 0 0 1 8 4z"/>
              </svg>
              <span className="text-lg font-black text-[#1d1c1d]">Later</span>
            </header>
            <TabBar tabs={tabs} activeId={activeTabId} onSelect={setActiveTabId} onCreateTab={createTab} onRenameTab={renameTab} onDeleteTab={deleteTab} />
            <div className="flex-1 overflow-y-auto px-2 py-2">
              <MessageList messages={visibleMessages} tabs={tabs} activeTab={tabs.find(t => t.id === activeTabId)} onMove={moveMessage} onRemove={removeMessage} />
            </div>
            <DragOverlay>
              {draggingMessage ? <MessageCardPreview message={draggingMessage} /> : null}
            </DragOverlay>
          </DndContext>
        )}
      </main>
    </div>
  )
}

export default App
