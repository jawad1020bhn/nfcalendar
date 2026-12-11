'use client'

import type { ReactNode } from 'react'
import { cn } from '@/lib/utils'

type ExpressivePageHeaderProps = {
  eyebrow: ReactNode
  title: ReactNode
  description?: ReactNode
  trailing?: ReactNode
  className?: string
}

export function ExpressivePageHeader({
  eyebrow,
  title,
  description,
  trailing,
  className,
}: ExpressivePageHeaderProps) {
  return (
    <header className={cn('expressive-page-header', className)}>
      <div className="expressive-page-header-copy">
        <p className="expressive-eyebrow">{eyebrow}</p>
        <h1 className="expressive-page-title">{title}</h1>
        {description && <p className="expressive-page-description">{description}</p>}
      </div>
      {trailing && <div className="expressive-page-header-trailing">{trailing}</div>}
    </header>
  )
}

type ExpressiveSectionHeadingProps = {
  eyebrow?: ReactNode
  title: ReactNode
  trailing?: ReactNode
}

export function ExpressiveSectionHeading({ eyebrow, title, trailing }: ExpressiveSectionHeadingProps) {
  return (
    <div className="expressive-section-heading">
      <div className="expressive-section-copy">
        {eyebrow && <p className="expressive-eyebrow">{eyebrow}</p>}
        <h2 className="expressive-section-title">{title}</h2>
      </div>
      {trailing && <div className="expressive-section-trailing">{trailing}</div>}
    </div>
  )
}
