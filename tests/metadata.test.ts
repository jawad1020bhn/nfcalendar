import { describe, expect, it } from 'vitest'
import { getMetadataBase } from '../src/lib/tracker/metadata'

describe('metadata base selection', () => {
  it('uses an explicit public site URL', () => {
    expect(getMetadataBase('https://steady.example')).toEqual(new URL('https://steady.example'))
  })

  it('converts the Vercel production host to HTTPS', () => {
    expect(getMetadataBase(undefined, 'steady.example')).toEqual(new URL('https://steady.example'))
    expect(getMetadataBase(undefined, 'https://steady.example')).toEqual(new URL('https://steady.example'))
  })

  it('returns undefined rather than a localhost URL when not configured', () => {
    expect(getMetadataBase()).toBeUndefined()
    expect(getMetadataBase('http://localhost:3000')).toBeUndefined()
    expect(getMetadataBase(undefined, '127.0.0.1:3000')).toBeUndefined()
  })
})
