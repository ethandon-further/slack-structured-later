import { useEffect, useState } from 'react'
import { apiUrl } from '../lib/api'
import type { Tab, Message } from '../types'

type State = {
  tabs: Tab[]
  messages: Message[]
  activeTabId: string | null
  loading: boolean
  error: boolean
}

export function useLaterData() {
  const [state, setState] = useState<State>({
    tabs: [],
    messages: [],
    activeTabId: null,
    loading: true,
    error: false,
  })

  useEffect(() => {
    Promise.all([
      fetch(apiUrl('/api/tabs')).then(r => r.json()),
      fetch(apiUrl('/api/messages')).then(r => r.json()),
    ])
      .then(([tabs, messages]: [Tab[], Message[]]) => {
        const defaultTab = tabs.find(t => t.isDefault) ?? tabs[0]
        setState({
          tabs,
          messages,
          activeTabId: defaultTab?.id ?? null,
          loading: false,
          error: false,
        })
      })
      .catch(() => {
        setState(s => ({ ...s, loading: false, error: true }))
      })
  }, [])

  function setActiveTabId(activeTabId: string) {
    setState(s => ({ ...s, activeTabId }))
  }

  async function createTab(label: string) {
    const res = await fetch(apiUrl('/api/tabs'), {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ label }),
    })
    const newTab: Tab = await res.json()
    setState(s => ({ ...s, tabs: [...s.tabs, newTab], activeTabId: newTab.id }))
  }

  async function renameTab(id: string, label: string) {
    await fetch(apiUrl(`/api/tabs/${id}`), {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ label }),
    })
    setState(s => ({
      ...s,
      tabs: s.tabs.map(t => (t.id === id ? { ...t, label } : t)),
    }))
  }

  async function removeMessage(messageId: string) {
    setState(s => ({
      ...s,
      messages: s.messages.map(m => m.id === messageId ? { ...m, tabId: null } : m),
    }))
    await fetch(apiUrl(`/api/messages/${messageId}`), { method: 'DELETE' })
  }

  async function moveMessage(messageId: string, tabId: string) {
    setState(s => {
      const maxOrder = s.messages
        .filter(m => m.id !== messageId && (m.tabId ?? null) === tabId)
        .reduce((max, m) => Math.max(max, m.order ?? 0), -1)
      return {
        ...s,
        messages: s.messages.map(m =>
          m.id === messageId ? { ...m, tabId, order: maxOrder + 1 } : m
        ),
      }
    })
    await fetch(apiUrl(`/api/messages/${messageId}`), {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ tabId }),
    })
  }

  async function reorderMessages(tabId: string, orderedIds: string[]) {
    const orderById = new Map(orderedIds.map((id, index) => [id, index]))
    setState(s => ({
      ...s,
      messages: s.messages.map(m =>
        m.tabId === tabId && orderById.has(m.id)
          ? { ...m, order: orderById.get(m.id)! }
          : m
      ),
    }))
    await fetch(apiUrl('/api/messages/reorder'), {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ orderedIds }),
    })
  }

  async function deleteTab(id: string) {
    await fetch(apiUrl(`/api/tabs/${id}`), { method: 'DELETE' })
    setState(s => {
      const defaultTab = s.tabs.find(t => t.isDefault) ?? s.tabs[0]
      const nextActiveId = s.activeTabId === id ? (defaultTab?.id ?? null) : s.activeTabId
      return {
        ...s,
        tabs: s.tabs.filter(t => t.id !== id),
        activeTabId: nextActiveId,
        messages: s.messages.map(m => m.tabId === id ? { ...m, tabId: defaultTab?.id ?? null } : m),
      }
    })
  }

  return { ...state, setActiveTabId, createTab, renameTab, deleteTab, moveMessage, reorderMessages, removeMessage }
}
