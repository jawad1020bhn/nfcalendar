/// <reference types="vite/client" />

import type { ComponentType, ReactNode } from 'react'
import { render, screen, within } from '@testing-library/react'
import { describe, expect, it } from 'vitest'

type Primitives = {
  ExpressivePageHeader: ComponentType<{
    eyebrow: ReactNode
    title: ReactNode
    description?: ReactNode
    trailing?: ReactNode
    className?: string
  }>
  ExpressiveSectionHeading: ComponentType<{
    eyebrow?: ReactNode
    title: ReactNode
    trailing?: ReactNode
  }>
}

const modules = import.meta.glob<Primitives>('../src/components/tracker/*.tsx')
const loadPrimitives = modules['../src/components/tracker/expressive-primitives.tsx']

describe('expressive page primitives', () => {
  it('keeps the page title, supporting copy, and action in one semantic header', async () => {
    expect(loadPrimitives).toBeTypeOf('function')
    if (!loadPrimitives) return
    const { ExpressivePageHeader } = await loadPrimitives()

    render(
      <ExpressivePageHeader
        eyebrow="Daily practice"
        title="Make today count"
        description="A private space for one honest next step."
        trailing={<button type="button">Write a note</button>}
      />,
    )

    const title = screen.getByRole('heading', { level: 1, name: 'Make today count' })
    const header = title.closest('header')

    expect(header).not.toBeNull()
    expect(within(header as HTMLElement).getByText('Daily practice')).toBeInTheDocument()
    expect(within(header as HTMLElement).getByText('A private space for one honest next step.')).toBeInTheDocument()
    expect(within(header as HTMLElement).getByRole('button', { name: 'Write a note' })).toBeInTheDocument()
  })

  it('exposes section titles as level-two headings with optional trailing actions', async () => {
    expect(loadPrimitives).toBeTypeOf('function')
    if (!loadPrimitives) return
    const { ExpressiveSectionHeading } = await loadPrimitives()

    render(<ExpressiveSectionHeading eyebrow="Cadence" title="This week" trailing={<button>View all</button>} />)

    const title = screen.getByRole('heading', { level: 2, name: 'This week' })
    expect(title).toBeInTheDocument()
    expect(screen.getByText('Cadence')).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'View all' })).toBeInTheDocument()
  })
})
