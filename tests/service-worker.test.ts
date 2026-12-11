import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { runInNewContext } from 'node:vm'
import { describe, expect, it, vi } from 'vitest'

const source = readFileSync(resolve(process.cwd(), 'public/sw.js'), 'utf8')

type FakeResponse = { ok: boolean; status: number; marker: string; clone: () => FakeResponse }
type FakeRequest = { url: string; method: string; mode: string; destination: string }
type FakeEvent = {
  request?: FakeRequest
  data?: { type: string }
  waitUntil?: (promise: Promise<unknown>) => void
  respondWith?: (promise: Promise<unknown>) => void
}
type CacheRequest = string | FakeRequest

function response(marker: string, status = 200): FakeResponse {
  const value: FakeResponse = { ok: status >= 200 && status < 300, status, marker, clone: () => ({ ...value }) }
  return value
}

function makeWorker(networkFetch: (request: FakeRequest) => Promise<FakeResponse>, initialCaches: Record<string, Record<string, FakeResponse>> = {}) {
  const listeners: Record<string, (event: FakeEvent) => void> = {}
  const store = new Map<string, Map<string, FakeResponse>>()
  for (const [cacheName, values] of Object.entries(initialCaches)) store.set(cacheName, new Map(Object.entries(values)))
  const cacheFor = (name: string) => {
    if (!store.has(name)) store.set(name, new Map())
    const entries = store.get(name)!
    return {
      addAll: vi.fn(async () => {}),
      put: vi.fn(async (request: CacheRequest, value: FakeResponse) => { entries.set(typeof request === 'string' ? request : request.url, value) }),
    }
  }
  const caches = {
    open: vi.fn(async (name: string) => cacheFor(name)),
    keys: vi.fn(async () => [...store.keys()]),
    delete: vi.fn(async (name: string) => store.delete(name)),
    match: vi.fn(async (request: CacheRequest) => {
      const key = typeof request === 'string' ? request : request.url
      for (const entries of store.values()) {
        if (entries.has(key)) return entries.get(key)
      }
      return undefined
    }),
  }
  const self = {
    location: { origin: 'https://steady.test' },
    clients: { claim: vi.fn(async () => {}) },
    skipWaiting: vi.fn(async () => {}),
    addEventListener: (type: string, listener: (event: FakeEvent) => void) => { listeners[type] = listener },
  }
  runInNewContext(source, { self, caches, fetch: networkFetch, URL })
  return { listeners, caches, store, self }
}

describe('service worker caching', () => {
  it('preserves caches not owned by this app during activation', async () => {
    const { listeners, caches, store } = makeWorker(async () => response('network'), {
      unrelated: {},
      'steady-v1': {},
      'steady-v2': {},
    })
    let lifetime: Promise<unknown> | undefined

    listeners.activate({ waitUntil: (promise) => { lifetime = promise } })
    await lifetime

    expect(store.has('unrelated')).toBe(true)
    expect(caches.delete).toHaveBeenCalledWith('steady-v1')
    expect(caches.delete).not.toHaveBeenCalledWith('unrelated')
  })

  it('does not cache an unsuccessful navigation response', async () => {
    const fetcher = vi.fn(async () => response('server error', 500))
    const { listeners, caches } = makeWorker(fetcher)
    const waitUntil = vi.fn()
    const respondWith = vi.fn()
    const request: FakeRequest = { url: 'https://steady.test/', method: 'GET', mode: 'navigate', destination: '' }

    listeners.fetch({ request, respondWith, waitUntil })
    const result = await respondWith.mock.calls[0][0]

    expect(result.status).toBe(500)
    expect(caches.open).not.toHaveBeenCalled()
    expect(waitUntil).toHaveBeenCalled()
  })

  it('waits for a successful navigation cache write before event cleanup', async () => {
    const fetcher = vi.fn(async () => response('fresh shell'))
    const { listeners, store } = makeWorker(fetcher)
    const waitUntil = vi.fn()
    const respondWith = vi.fn()
    const request: FakeRequest = { url: 'https://steady.test/', method: 'GET', mode: 'navigate', destination: '' }

    listeners.fetch({ request, respondWith, waitUntil })
    const result = await respondWith.mock.calls[0][0]
    await waitUntil.mock.calls[0][0]

    expect(result.marker).toBe('fresh shell')
    expect(store.get('steady-v2')?.get(request.url)?.marker).toBe('fresh shell')
  })

  it('uses the cached app shell for offline query navigations before the offline page', async () => {
    const shell = response('cached shell')
    const fetcher = vi.fn(async () => { throw new Error('offline') })
    const { listeners, caches } = makeWorker(fetcher, {
      'steady-v2': { 'https://steady.test/': shell },
    })
    const request: FakeRequest = { url: 'https://steady.test/?view=calendar', method: 'GET', mode: 'navigate', destination: '' }
    const respondWith = vi.fn()

    listeners.fetch({ request, respondWith, waitUntil: vi.fn() })
    const result = await respondWith.mock.calls[0][0]

    expect(result.marker).toBe('cached shell')
    expect(caches.match).toHaveBeenCalledWith('https://steady.test/')
  })
})
