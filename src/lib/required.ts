/**
 * Unwraps a lookup that valid data always satisfies. A miss means the data is
 * broken, so it fails with a name instead of spreading `undefined` or `NaN`.
 */
export function required<T>(value: T | undefined, what: string): T {
  if (value === undefined) throw new Error(`Missing ${what}`)
  return value
}
