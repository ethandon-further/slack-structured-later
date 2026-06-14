import { useEffect, useState } from 'react'
import { apiUrl } from './lib/api'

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
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(false)

  useEffect(() => {
    Promise.all([
      fetch(apiUrl('/api/tabs')).then(r => r.json()),
      fetch(apiUrl('/api/messages')).then(r => r.json()),
    ])
      .then(([tabsData, messagesData]) => {
        setTabs(tabsData)
        setMessages(messagesData)
        setLoading(false)
      })
      .catch(() => {
        setError(true)
        setLoading(false)
      })
  }, [])

  return (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center">
      <div className="text-center">
        <h1 className="text-3xl font-bold text-gray-900">Structured Later</h1>
        {loading && <p className="mt-2 text-gray-400">Loading…</p>}
        {error && <p className="mt-2 text-red-600">Could not connect to server</p>}
        {!loading && !error && (
          <p className="mt-2 text-green-600">
            {tabs.length} tabs · {messages.length} messages
          </p>
        )}
      </div>
    </div>
  )
}

export default App
