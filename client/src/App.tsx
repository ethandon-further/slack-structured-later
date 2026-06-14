import { useLaterData } from './hooks/useLaterData'
import TabBar from './components/TabBar'
import MessageList from './components/MessageList'

function App() {
  const { tabs, messages, activeTabId, loading, error, setActiveTabId, createTab, renameTab, deleteTab, moveMessage, removeMessage } = useLaterData()

  const visibleMessages = messages.filter(m => m.tabId === activeTabId)

  return (
    <div className="flex h-screen bg-white font-sans">
      {/* Sidebar */}
      <aside className="w-64 bg-[#3f0e40] flex flex-col flex-shrink-0">
        <div className="px-4 py-3 border-b border-[#522653]">
          <span className="text-white font-bold text-lg">Acme Corp</span>
        </div>
        <nav className="flex-1 px-2 py-2">
          <button className="w-full text-left px-3 py-1.5 rounded text-[#cfc3d0] hover:bg-[#522653] text-sm">
            # general
          </button>
          <button className="w-full text-left px-3 py-1.5 rounded text-[#cfc3d0] hover:bg-[#522653] text-sm">
            # engineering
          </button>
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

      {/* Main panel */}
      <main className="flex-1 flex flex-col overflow-hidden">
        <header className="px-6 py-3 border-b border-gray-200 flex items-center gap-2">
          <span className="text-lg font-bold text-[#1d1c1d]">Later</span>
        </header>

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

        {!loading && !error && activeTabId && (
          <>
            <TabBar tabs={tabs} activeId={activeTabId} onSelect={setActiveTabId} onCreateTab={createTab} onRenameTab={renameTab} onDeleteTab={deleteTab} />
            <div className="flex-1 overflow-y-auto px-2 py-2">
              <MessageList messages={visibleMessages} tabs={tabs} onMove={moveMessage} onRemove={removeMessage} />
            </div>
          </>
        )}
      </main>
    </div>
  )
}

export default App
