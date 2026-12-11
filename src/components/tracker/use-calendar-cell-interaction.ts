'use client'

import * as React from 'react'

type CellHandlers = Pick<React.ButtonHTMLAttributes<HTMLButtonElement>, 'onClick' | 'onPointerDown' | 'onPointerUp' | 'onPointerCancel'>

type CalendarCellInteractionOptions = {
  onMark: (date: string) => void
  onOpenNote: (date: string) => void
  onSelect: (date: string) => void
  today: string
}

export function useCalendarCellInteraction({ onMark, onOpenNote, onSelect, today }: CalendarCellInteractionOptions) {
  const pendingMark = React.useRef<ReturnType<typeof setTimeout> | null>(null)
  const longPress = React.useRef<ReturnType<typeof setTimeout> | null>(null)
  const lastTap = React.useRef<{ date: string; time: number } | null>(null)
  const suppressClick = React.useRef(false)

  const clearPendingMark = React.useCallback(() => {
    if (pendingMark.current) clearTimeout(pendingMark.current)
    pendingMark.current = null
  }, [])

  const clearLongPress = React.useCallback(() => {
    if (longPress.current) clearTimeout(longPress.current)
    longPress.current = null
  }, [])

  React.useEffect(() => () => {
    clearPendingMark()
    clearLongPress()
  }, [clearLongPress, clearPendingMark])

  return React.useCallback((date: string): CellHandlers => ({
    onPointerDown: () => {
      if (date > today) return
      suppressClick.current = false
      clearLongPress()
      longPress.current = setTimeout(() => {
        onSelect(date)
        suppressClick.current = true
      }, 500)
    },
    onPointerUp: () => {
      clearLongPress()
    },
    onPointerCancel: () => {
      clearLongPress()
      suppressClick.current = false
    },
    onClick: (event) => {
      if (date > today) return
      if (suppressClick.current) {
        suppressClick.current = false
        return
      }

      const now = Date.now()
      const previous = lastTap.current
      if (event.detail === 0) {
        clearPendingMark()
        lastTap.current = null
        onMark(date)
        return
      }
      if (previous?.date === date && now - previous.time < 300) {
        clearPendingMark()
        lastTap.current = null
        onOpenNote(date)
        return
      }

      lastTap.current = { date, time: now }
      clearPendingMark()
      pendingMark.current = setTimeout(() => {
        pendingMark.current = null
        lastTap.current = null
        onMark(date)
      }, 300)
    },
  }), [clearLongPress, clearPendingMark, onMark, onOpenNote, onSelect, today])
}
