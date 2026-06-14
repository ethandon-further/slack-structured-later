export type Tab = {
  id: string
  label: string
  isDefault: boolean
}

export type Message = {
  id: string
  tabId?: string | null
  sender: string
  initials: string
  channel: string
  preview: string
  timestamp: string
  threadCount: number
}
