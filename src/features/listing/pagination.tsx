import type { MouseEvent, ReactNode } from 'react'

import { useMessages } from '@/i18n/locale-context'
import { listingMessages } from '@/i18n/messages/listing'
import { cn } from '@/lib/cn'

const SIBLING_COUNT = 1

function range(start: number, end: number): number[] {
  const result: number[] = []
  for (let i = start; i <= end; i++) result.push(i)
  return result
}

function getPageNumbers(
  currentPage: number,
  totalPages: number,
): (number | 'ellipsis-start' | 'ellipsis-end')[] {
  const totalSlots = SIBLING_COUNT * 2 + 5 // siblings + first + last + current + 2 ellipsis
  if (totalPages <= totalSlots) return range(1, totalPages)

  const leftSibling = Math.max(currentPage - SIBLING_COUNT, 1)
  const rightSibling = Math.min(currentPage + SIBLING_COUNT, totalPages)

  const showLeftEllipsis = leftSibling > 2
  const showRightEllipsis = rightSibling < totalPages - 1

  if (!showLeftEllipsis && showRightEllipsis) {
    const leftRange = range(1, 3 + SIBLING_COUNT * 2)
    return [...leftRange, 'ellipsis-end', totalPages]
  }

  if (showLeftEllipsis && !showRightEllipsis) {
    const rightRange = range(totalPages - (2 + SIBLING_COUNT * 2), totalPages)
    return [1, 'ellipsis-start', ...rightRange]
  }

  return [
    1,
    'ellipsis-start',
    ...range(leftSibling, rightSibling),
    'ellipsis-end',
    totalPages,
  ]
}

const FocusRing =
  'focus-visible:ring-2 focus-visible:ring-ocean-500 focus-visible:outline-none'

const StepClass = cn(
  'flex h-10 min-w-10 items-center justify-center rounded-full px-2 text-sm font-medium text-gray-600 transition-colors hover:bg-ocean-50 hover:text-ocean-700 disabled:pointer-events-none disabled:opacity-40 sm:px-3 pointer-coarse:h-11',
  FocusRing,
)

function isPlainClick(e: MouseEvent) {
  return !e.metaKey && !e.ctrlKey && !e.shiftKey && !e.altKey && e.button === 0
}

/** A link when the page has a URL, so it can be crawled or opened in a new tab. */
function PageControl({
  children,
  disabled = false,
  href,
  onSelect,
  ...rest
}: {
  'aria-current'?: 'page'
  'aria-label': string
  children: ReactNode
  className: string
  disabled?: boolean
  href?: string
  onSelect: () => void
}) {
  if (href && !disabled) {
    return (
      <a
        {...rest}
        href={href}
        onClick={(e) => {
          if (!isPlainClick(e)) return
          e.preventDefault()
          onSelect()
        }}
      >
        {children}
      </a>
    )
  }
  return (
    <button {...rest} disabled={disabled} type="button" onClick={onSelect}>
      {children}
    </button>
  )
}

export function Pagination({
  currentPage,
  totalPages,
  onPageChange,
  getPageHref,
}: {
  currentPage: number
  totalPages: number
  onPageChange: (page: number) => void
  /** Pages with their own URL render as links */
  getPageHref?: (page: number) => string
}) {
  const { pagination } = useMessages(listingMessages)

  if (totalPages <= 1) return null

  const pages = getPageNumbers(currentPage, totalPages)

  return (
    <nav aria-label={pagination.label} className="mt-10 flex justify-center">
      <ul className="flex flex-wrap items-center justify-center gap-0.5 sm:gap-1">
        <li>
          <PageControl
            aria-label={pagination.previousPage}
            className={StepClass}
            disabled={currentPage === 1}
            href={getPageHref?.(currentPage - 1)}
            onSelect={() => {
              onPageChange(currentPage - 1)
            }}
          >
            <svg
              aria-hidden="true"
              className="h-4 w-4 sm:mr-1"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                d="M15 19l-7-7 7-7"
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
              />
            </svg>
            <span className="sr-only sm:not-sr-only">
              {pagination.previous}
            </span>
          </PageControl>
        </li>

        {pages.map((page) =>
          typeof page === 'string' ? (
            <li key={page}>
              <span
                aria-hidden="true"
                className="flex h-10 w-6 items-center justify-center text-sm text-gray-600 sm:w-10"
              >
                …
              </span>
            </li>
          ) : (
            <li key={page}>
              <PageControl
                aria-current={page === currentPage ? 'page' : undefined}
                aria-label={pagination.page(page)}
                className={cn(
                  'group flex h-10 w-9 items-center justify-center rounded-full sm:w-10 pointer-coarse:h-11',
                  FocusRing,
                )}
                href={getPageHref?.(page)}
                onSelect={() => {
                  onPageChange(page)
                }}
              >
                {/* The circle is drawn inside the control: at 44px wide, seven
                    pages and both arrows do not fit a 375px screen */}
                <span
                  className={cn(
                    'flex size-9 items-center justify-center rounded-full text-sm font-medium transition-colors sm:size-10',
                    page === currentPage
                      ? 'bg-ocean-600 text-white'
                      : 'text-gray-700 group-hover:bg-ocean-50 group-hover:text-ocean-700',
                  )}
                >
                  {page}
                </span>
              </PageControl>
            </li>
          ),
        )}

        <li>
          <PageControl
            aria-label={pagination.nextPage}
            className={StepClass}
            disabled={currentPage === totalPages}
            href={getPageHref?.(currentPage + 1)}
            onSelect={() => {
              onPageChange(currentPage + 1)
            }}
          >
            <span className="sr-only sm:not-sr-only">{pagination.next}</span>
            <svg
              aria-hidden="true"
              className="h-4 w-4 sm:ml-1"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                d="M9 5l7 7-7 7"
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
              />
            </svg>
          </PageControl>
        </li>
      </ul>
    </nav>
  )
}
