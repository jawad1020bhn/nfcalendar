import { act, renderHook } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { useInstallPrompt } from '../src/components/tracker/use-install-prompt'

function installEvent(outcome: 'accepted' | 'dismissed' = 'accepted') {
  const event = new Event('beforeinstallprompt', { cancelable: true }) as Event & {
    prompt: () => Promise<void>
    userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }>
  }
  event.prompt = vi.fn(async () => {})
  event.userChoice = Promise.resolve({ outcome })
  return event
}

describe('PWA install prompt', () => {
  beforeEach(() => {
    localStorage.clear()
    vi.useFakeTimers()
    window.matchMedia = vi.fn().mockReturnValue({ matches: false, addListener: vi.fn(), removeListener: vi.fn() })
  })
  afterEach(() => { vi.useRealTimers(); vi.restoreAllMocks() })

  it('stays hidden until a real install event arrives', () => {
    const { result } = renderHook(() => useInstallPrompt())
    expect(result.current.showPrompt).toBe(false)
    act(() => { vi.advanceTimersByTime(20_000) })
    expect(result.current.showPrompt).toBe(false)
  })

  it('shows after a supported install event, then prompts the browser', async () => {
    const { result } = renderHook(() => useInstallPrompt())
    const event = installEvent()
    act(() => { window.dispatchEvent(event) })
    expect(event.defaultPrevented).toBe(true)
    act(() => { vi.advanceTimersByTime(10_000) })
    expect(result.current.showPrompt).toBe(true)
    await act(async () => { await result.current.promptInstall() })
    expect(event.prompt).toHaveBeenCalled()
    expect(result.current.showPrompt).toBe(false)
  })

  it('stays hidden after a recent dismissal', () => {
    localStorage.setItem('steady-install-dismissed', String(Date.now()))
    const { result } = renderHook(() => useInstallPrompt())
    expect(result.current.showPrompt).toBe(false)
  })

  it('stays hidden in standalone mode', () => {
    window.matchMedia = vi.fn().mockReturnValue({ matches: true, addListener: vi.fn(), removeListener: vi.fn() })
    const { result } = renderHook(() => useInstallPrompt())
    act(() => { window.dispatchEvent(installEvent()) })
    act(() => { vi.advanceTimersByTime(10_000) })
    expect(result.current.isInstalled).toBe(true)
    expect(result.current.showPrompt).toBe(false)
  })

  it('tolerates storage access failures', () => {
    vi.spyOn(Storage.prototype, 'getItem').mockImplementation(() => { throw new Error('storage disabled') })
    vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => { throw new Error('storage disabled') })
    const { result } = renderHook(() => useInstallPrompt())
    expect(result.current.showPrompt).toBe(false)
    act(() => { window.dispatchEvent(installEvent('dismissed')) })
    act(() => { vi.advanceTimersByTime(10_000) })
    expect(result.current.showPrompt).toBe(true)
    expect(() => result.current.dismiss()).not.toThrow()
  })
})
