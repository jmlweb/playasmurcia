import { describe, expect, it } from 'vitest'

import { required } from './required'

describe('required', () => {
  it('returns the value, falsy ones included', () => {
    expect(required('a', 'letter')).toBe('a')
    expect(required(0, 'number')).toBe(0)
    expect(required(null, 'nullable')).toBeNull()
  })

  it('names what is missing', () => {
    expect(() => {
      required(undefined, 'first station')
    }).toThrow('Missing first station')
  })
})
