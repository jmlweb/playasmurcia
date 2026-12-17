import { Link } from '@tanstack/react-router'

import { useMessages } from '@/i18n/locale-context'
import { layoutMessages } from '@/i18n/messages/layout'

type BreadcrumbItem = {
  label: string
  href?: string
}

export type { BreadcrumbItem }

export function Breadcrumb({
  items,
  tone = 'default',
}: {
  items: BreadcrumbItem[]
  tone?: 'default' | 'onPhoto'
}) {
  const isOnPhoto = tone === 'onPhoto'
  const { nav } = useMessages(layoutMessages)
  return (
    <nav
      aria-label={nav.breadcrumb}
      className={
        isOnPhoto ? 'mb-4 text-sm text-white' : 'mb-8 text-sm text-gray-500'
      }
    >
      {items.map((item, i) => (
        <span key={item.href ?? item.label}>
          {i > 0 && (
            <span aria-hidden="true" className="mx-2">
              /
            </span>
          )}
          {item.href ? (
            <Link
              className={
                isOnPhoto
                  ? 'underline decoration-white/50 underline-offset-2 hover:decoration-white focus-visible:decoration-white focus-visible:outline-none'
                  : 'transition-colors hover:text-ocean-600 focus-visible:text-ocean-600 focus-visible:underline focus-visible:outline-none'
              }
              to={item.href}
            >
              {item.label}
            </Link>
          ) : (
            <span
              aria-current="page"
              className={
                isOnPhoto ? 'font-semibold text-white' : 'text-gray-600'
              }
            >
              {item.label}
            </span>
          )}
        </span>
      ))}
    </nav>
  )
}
