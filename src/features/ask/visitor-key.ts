const groupsOf = (part: string) => part.split(':').filter(Boolean)

/**
 * Rate-limit key for a client address. One IPv6 customer owns a whole /64, so
 * the key is that prefix: rotating inside it must not reset the count.
 */
export function visitorKey(address: string | undefined): string {
  if (!address) return 'unknown'
  if (!address.includes(':')) return address
  const parts = address.toLowerCase().split('::')
  const head = groupsOf(parts[0] ?? '')
  if (parts.length === 1) return head.slice(0, 4).join(':')
  // `::` stands for the zero groups missing from the eight
  const missing = 8 - head.length - groupsOf(parts[1] ?? '').length
  return [...head, ...Array<string>(Math.max(missing, 0)).fill('0')]
    .slice(0, 4)
    .join(':')
}
