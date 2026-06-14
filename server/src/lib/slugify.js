// Turn a human label into a url-safe id fragment. Shared by tab and group
// id generation so the two can't drift.
export function slugify(label) {
  return label.toLowerCase().replace(/\s+/g, '-').replace(/[^a-z0-9-]/g, '')
}
