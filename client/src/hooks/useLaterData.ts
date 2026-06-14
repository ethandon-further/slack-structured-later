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

  return { ...state, setActiveTabId }
}
