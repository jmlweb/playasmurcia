import type { ReactNode } from 'react'

import { ChevronDownIcon } from '@/components/ui/icons'

type DisclosureProps = {
  summary: string
  children: ReactNode
  /** `night` sits on the dark band */
  tone?: 'light' | 'night'
  className?: string
}

const summaryClass = {
  light:
    'text-ocean-600 hover:text-ocean-700 focus-visible:ring-ocean-500 focus-visible:ring-offset-2',
  night:
    'text-ocean-100 hover:text-white focus-visible:ring-ocean-300 focus-visible:ring-offset-2 focus-visible:ring-offset-ocean-900',
} as const

/**
 * Detail the slide does not need on screen. Native `<details>`, so the content
 * is in the HTML for search engines and agents while it is closed.
 */
export function Disclosure({
  summary,
  children,
  tone = 'light',
  className = '',
}: DisclosureProps) {
  return (
    <details className={`group/disclosure ${className}`}>
      <summary
        className={`inline-flex min-h-11 cursor-pointer list-none items-center gap-1.5 rounded-sm text-sm font-medium transition-colors focus-visible:ring-2 focus-visible:outline-none [&::-webkit-details-marker]:hidden ${summaryClass[tone]}`}
      >
        {summary}
        <ChevronDownIcon className="h-4 w-4 transition-transform group-open/disclosure:rotate-180 motion-reduce:transition-none" />
      </summary>
      <div className="pt-2 pb-2">{children}</div>
    </details>
  )
}
