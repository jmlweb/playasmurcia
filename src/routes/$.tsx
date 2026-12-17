import { createFileRoute, notFound } from '@tanstack/react-router'

import { NotFound } from '@/components/layout/not-found'
import { layoutMessages } from '@/i18n/messages/layout'

// A route of its own: an unmatched URL never runs a head() that could name the error
export const Route = createFileRoute('/$')({
  loader: () => {
    throw notFound()
  },
  head: ({ match }) => ({
    meta: [
      {
        title: layoutMessages[match.context.i18n.locale].notFound.documentTitle,
      },
    ],
  }),
  notFoundComponent: NotFound,
})
