import type { AppView } from '@/components/tracker/app-ui-context'

export type StartupIntent = { view?: AppView; action?: 'mark' }

type StartupActions = {
  setView: (view: AppView) => void
  openNote: (date: string) => void
  today: string
}

export function getStartupIntent(search: string): StartupIntent | null {
  const params = new URLSearchParams(search)
  const viewValue = params.get('view')
  const actionValue = params.get('action')
  const intent: StartupIntent = {}

  if (viewValue === 'calendar' || viewValue === 'stats') intent.view = viewValue
  if (actionValue === 'mark') intent.action = 'mark'

  return intent.view || intent.action ? intent : null
}

export function getStartupView(intent: StartupIntent | null, savedView: AppView): AppView {
  if (intent?.view) return intent.view
  if (intent?.action === 'mark') return 'today'
  return savedView
}

export function applyStartupIntent(search: string, savedView: AppView, actions: StartupActions): StartupIntent | null {
  const intent = getStartupIntent(search)
  actions.setView(getStartupView(intent, savedView))
  if (intent?.action === 'mark') actions.openNote(actions.today)
  return intent
}
