import { cleanup, fireEvent, render, screen, within } from '@testing-library/react'
import { afterEach, describe, expect, it } from 'vitest'
import { AppUIProvider } from '../src/components/tracker/app-ui-context'
import { BottomNav } from '../src/components/tracker/bottom-nav'
import { DesktopSidebar } from '../src/components/tracker/desktop-sidebar'

afterEach(cleanup)

function NavigationPair() {
  return (
    <AppUIProvider>
      <BottomNav />
      <DesktopSidebar />
    </AppUIProvider>
  )
}

describe('responsive navigation', () => {
  it('uses the same four view labels and tracks the selected view in both layouts', () => {
    render(<NavigationPair />)

    const mobile = screen.getByRole('navigation', { name: 'Main navigation' })
    const desktop = screen.getByRole('navigation', { name: 'Workspace sections' })
    const labels = ['Today', 'Calendar', 'Stats', 'More']

    for (const nav of [mobile, desktop]) {
      for (const label of labels) {
        expect(within(nav).getByRole('button', { name: new RegExp(label) })).toBeInTheDocument()
      }
      expect(within(nav).getAllByRole('button').filter((button) => button.getAttribute('aria-current') === 'page')).toHaveLength(1)
    }

    fireEvent.click(within(mobile).getByRole('button', { name: 'Calendar' }))

    expect(within(mobile).getByRole('button', { name: 'Calendar' })).toHaveAttribute('aria-current', 'page')
    expect(within(desktop).getByRole('button', { name: /Calendar/ })).toHaveAttribute('aria-current', 'page')
  })
})
