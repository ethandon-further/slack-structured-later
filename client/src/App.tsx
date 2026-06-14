import { useEffect, useState } from 'react'
import { apiUrl } from './lib/api'
import TabBar from './components/TabBar'
import MessageList from './components/MessageList'

type Tab = { id: string; label: string; isDefault: boolean }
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

function App() {
  const [tabs, setTabs] = useState<Tab[]>([])
  const [messages, setMessages] = useState<Message[]>([])
  const [activeTabId, setActiveTabId] = useState<string | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(false)

  useEffect(() => {
    Promise.all([
      fetch(apiUrl('/api/tabs')).then(r => r.json()),
      fetch(apiUrl('/api/messages')).then(r => r.json()),
    ])
      .then(([tabsData, messagesData]: [Tab[], Message[]]) => {
        setTabs(tabsData)
        setMessages(messagesData)
        const defaultTab = tabsData.find(t => t.isDefault) ?? tabsData[0]
        if (defaultTab) setActiveTabId(defaultTab.id)
        setLoading(false)
      })
      .catch(() => {
        setError(true)
        setLoading(false)
      })
  }, [])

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
        {/* Header */}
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
            <TabBar tabs={tabs} activeId={activeTabId} onSelect={setActiveTabId} />
            <div className="flex-1 overflow-y-auto px-2 py-2">
              <MessageList messages={visibleMessages} />
            </div>
          </>
        )}
      </main>
    </div>
  )
}

export default App
