import type { Group, Message } from '../types'

// A tab's content as a single ordered sequence of root items (top-level
// messages and groups, interleaved) plus each group's ordered member list.
export type RootItem = { kind: 'message' | 'group'; id: string }
export type Tree = {
  root: RootItem[]
  members: Record<string, string[]>
}

export const ROOT = 'root'
export const DROP_PREFIX = 'drop:'
export const TAB_PREFIX = 'tab:'

const byOrder = <T extends { order?: number }>(a: T, b: T) => (a.order ?? 0) - (b.order ?? 0)

// Derive the tree for one tab from the flat message/group state.
export function buildTree(messages: Message[], groups: Group[], tabId: string): Tree {
  const tabGroups = groups.filter(g => g.tabId === tabId)
  const tabMessages = messages.filter(m => (m.tabId ?? null) === tabId)

  const rootMessages = tabMessages
    .filter(m => (m.groupId ?? null) === null)
    .map(m => ({ item: { kind: 'message' as const, id: m.id }, order: m.order ?? 0 }))
  const rootGroups = tabGroups.map(g => ({ item: { kind: 'group' as const, id: g.id }, order: g.order ?? 0 }))

  const root = [...rootMessages, ...rootGroups].sort(byOrder).map(x => x.item)

  const members: Record<string, string[]> = {}
  for (const g of tabGroups) {
    members[g.id] = tabMessages
      .filter(m => m.groupId === g.id)
      .sort(byOrder)
      .map(m => m.id)
  }
  return { root, members }
}

// Which container a message currently sits in: ROOT or a group id.
export function findMessageContainer(tree: Tree, messageId: string): string | null {
  if (tree.root.some(it => it.kind === 'message' && it.id === messageId)) return ROOT
  for (const gid of Object.keys(tree.members)) {
    if (tree.members[gid].includes(messageId)) return gid
  }
  return null
}

// Resolve a drag-over target id to the container a dragged message would enter.
export function containerForOver(tree: Tree, overId: string): string | null {
  if (overId === ROOT) return ROOT
  if (overId.startsWith(DROP_PREFIX)) return overId.slice(DROP_PREFIX.length)
  if (tree.members[overId]) return overId // hovering a group header → into that group
  if (tree.root.some(it => it.kind === 'message' && it.id === overId)) return ROOT
  for (const gid of Object.keys(tree.members)) {
    if (tree.members[gid].includes(overId)) return gid
  }
  return null
}

// Root-sequence index a drag-over target maps to, for reordering a group block.
// Resolves group bodies and member messages back to their owning root item.
export function rootIndexForOver(tree: Tree, overId: string): number {
  if (overId === ROOT) return tree.root.length - 1
  const direct = tree.root.findIndex(it => it.id === overId)
  if (direct !== -1) return direct
  if (overId.startsWith(DROP_PREFIX)) {
    return tree.root.findIndex(it => it.id === overId.slice(DROP_PREFIX.length))
  }
  for (const gid of Object.keys(tree.members)) {
    if (tree.members[gid].includes(overId)) return tree.root.findIndex(it => it.id === gid)
  }
  return -1
}

// The ordered {kind,id} list for one container — used to persist order.
export function containerItems(tree: Tree, containerId: string): RootItem[] {
  if (containerId === ROOT) return tree.root
  return (tree.members[containerId] ?? []).map(id => ({ kind: 'message' as const, id }))
}

// Move a message from one container to another (immutably), inserting at the
// position of `overId` when it points at an item, otherwise appending.
export function moveMessageBetween(tree: Tree, messageId: string, from: string, to: string, overId: string): Tree {
  if (from === to) return tree
  const next: Tree = {
    root: [...tree.root],
    members: Object.fromEntries(Object.entries(tree.members).map(([k, v]) => [k, [...v]])),
  }

  // Remove from source.
  if (from === ROOT) next.root = next.root.filter(it => !(it.kind === 'message' && it.id === messageId))
  else next.members[from] = next.members[from].filter(id => id !== messageId)

  // Determine insert index in destination.
  const insertIndex = (arr: string[]) => {
    const idx = arr.indexOf(overId)
    return idx === -1 ? arr.length : idx
  }

  if (to === ROOT) {
    const rootIds = next.root.map(it => it.id)
    const idx = overId.startsWith(DROP_PREFIX) || overId === ROOT ? next.root.length : insertIndex(rootIds)
    next.root.splice(idx, 0, { kind: 'message', id: messageId })
  } else {
    const arr = next.members[to]
    const idx = overId.startsWith(DROP_PREFIX) || tree.members[overId] ? arr.length : insertIndex(arr)
    arr.splice(idx, 0, messageId)
  }
  return next
}
