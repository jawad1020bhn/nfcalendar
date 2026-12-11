'use client'

import * as React from 'react'

type BeforeInstallPromptEvent = Event & {
  prompt: () => Promise<void>
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }>
}

interface NavigatorStandalone extends Navigator {
  standalone?: boolean
}

const DISMISSED_KEY = 'steady-install-dismissed'

function isStandalone(): boolean {
  if (typeof window === 'undefined') return false
  try {
    if (window.matchMedia?.('(display-mode: standalone)').matches) return true
  } catch {
    // Older webviews may not implement matchMedia.
  }
  return (window.navigator as NavigatorStandalone).standalone === true
}

function wasRecentlyDismissed(): boolean {
  if (typeof window === 'undefined') return true
  try {
    const raw = window.localStorage.getItem(DISMISSED_KEY)
    if (!raw) return false
    const timestamp = Number.parseInt(raw, 10)
    if (!Number.isFinite(timestamp)) return false
    return (Date.now() - timestamp) / (1000 * 60 * 60 * 24) < 7
  } catch {
    return false
  }
}

function rememberDismissal() {
  try {
    window.localStorage.setItem(DISMISSED_KEY, String(Date.now()))
  } catch {
    // Storage may be unavailable; dismissal still applies for this session.
  }
}

export function useInstallPrompt() {
  const [deferredPrompt, setDeferredPrompt] = React.useState<BeforeInstallPromptEvent | null>(null)
  const [isInstalled, setIsInstalled] = React.useState<boolean>(() => isStandalone())
  const [dismissed, setDismissed] = React.useState<boolean>(() => wasRecentlyDismissed())
  const [ready, setReady] = React.useState(false)
  const showTimer = React.useRef<ReturnType<typeof setTimeout> | null>(null)

  React.useEffect(() => {
    if (isInstalled || dismissed) return

    let cancelled = false
    const handler = (event: Event) => {
      event.preventDefault()
      setDeferredPrompt(event as BeforeInstallPromptEvent)
      setReady(false)
      if (showTimer.current) clearTimeout(showTimer.current)
      showTimer.current = setTimeout(() => {
        if (!cancelled) setReady(true)
      }, 10_000)
    }
    const installedHandler = () => {
      setIsInstalled(true)
      setReady(false)
      setDeferredPrompt(null)
    }

    window.addEventListener('beforeinstallprompt', handler)
    window.addEventListener('appinstalled', installedHandler)
    return () => {
      cancelled = true
      if (showTimer.current) clearTimeout(showTimer.current)
      window.removeEventListener('beforeinstallprompt', handler)
      window.removeEventListener('appinstalled', installedHandler)
    }
  }, [dismissed, isInstalled])

  const promptInstall = React.useCallback(async () => {
    if (!deferredPrompt) return
    try {
      await deferredPrompt.prompt()
      const choice = await deferredPrompt.userChoice
      if (choice.outcome === 'dismissed') {
        rememberDismissal()
        setDismissed(true)
      }
    } finally {
      setDeferredPrompt(null)
      setReady(false)
    }
  }, [deferredPrompt])

  const dismiss = React.useCallback(() => {
    rememberDismissal()
    setDismissed(true)
    setReady(false)
    setDeferredPrompt(null)
  }, [])

  return {
    showPrompt: ready && !!deferredPrompt && !isInstalled && !dismissed,
    isInstalled,
    promptInstall,
    dismiss,
  }
}
