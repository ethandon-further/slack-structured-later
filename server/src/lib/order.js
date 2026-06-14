// Highest display order within a container, or -1 when it's empty.
//
// A group (groupId !== null) scopes to that group's member messages. The tab
// root (groupId === null) spans both top-level messages and groups, since they
// share one ordering scale. Pass excludeMessageId/excludeGroupId to ignore an
// item being moved.
export function maxOrder(data, tabId, groupId = null, { excludeMessageId, excludeGroupId } = {}) {
  let max = -1
  if (groupId !== null) {
    for (const m of data.messages) {
      if (m.id !== excludeMessageId && m.groupId === groupId) max = Math.max(max, m.order ?? 0)
    }
    return max
  }
  for (const m of data.messages) {
    if (m.id !== excludeMessageId && (m.tabId ?? null) === tabId && (m.groupId ?? null) === null) {
      max = Math.max(max, m.order ?? 0)
    }
  }
  for (const g of data.groups) {
    if (g.id !== excludeGroupId && g.tabId === tabId) max = Math.max(max, g.order ?? 0)
  }
  return max
}
