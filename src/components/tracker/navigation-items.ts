import { BarChart3, CalendarDays, Home, MoreHorizontal, type LucideIcon } from 'lucide-react'
import type { AppView } from './app-ui-context'

export type AppNavItem = {
  key: AppView
  label: string
  caption: string
  icon: LucideIcon
}

export const APP_NAV_ITEMS: readonly AppNavItem[] = [
  { key: 'today', label: 'Today', caption: 'Daily practice', icon: Home },
  { key: 'calendar', label: 'Calendar', caption: 'The record', icon: CalendarDays },
  { key: 'stats', label: 'Stats', caption: 'Patterns & progress', icon: BarChart3 },
  { key: 'more', label: 'More', caption: 'Tools & settings', icon: MoreHorizontal },
]
