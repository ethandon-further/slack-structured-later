export type Tab = {
  id: string
  label: string
  isDefault: boolean
}

export type Group = {
  id: string
  tabId: string
  label: string
  // Position within the tab's root sequence — shared scale with top-level messages.
  order: number
}

export type Message = {
  id: string
  tabId?: string | null
  // Group membership within the tab. null/omitted means the message sits at the
  // tab's top level (root), interleaved with groups by `order`.
  groupId?: string | null
  // Position within the message's container — the tab root, or its group.
  order?: number
  sender: string
  initials: string
  channel: string
  preview: string
  timestamp: string
  threadCount: number
}
