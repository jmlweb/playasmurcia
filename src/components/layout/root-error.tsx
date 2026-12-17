import {
  type ErrorComponentProps,
  Link,
  useRouter,
} from '@tanstack/react-router'

import { commonMessages } from '@/i18n/messages/common'
import { layoutMessages } from '@/i18n/messages/layout'

export function RootErrorComponent({ reset }: ErrorComponentProps) {
  // Rendered in place of the root component, so above its LocaleProvider
  const { locale } = useRouter().options.context.i18n
  const common = commonMessages[locale]
  const { rootError: messages } = layoutMessages[locale]
  return (
    <main className="flex min-h-screen flex-col items-center justify-center bg-sand-50 px-4 text-center">
      <p className="mb-3 text-7xl font-normal text-ocean-200">!</p>
      <h1 className="mb-2 text-2xl font-normal text-gray-900">
        {messages.title}
      </h1>
      <p className="mb-8 text-gray-500">{messages.body}</p>
      <div className="flex flex-wrap justify-center gap-3">
        <button
          className="rounded-full bg-ocean-600 px-6 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-ocean-700 focus-visible:ring-2 focus-visible:ring-ocean-500 focus-visible:ring-offset-2 focus-visible:outline-none"
          type="button"
          onClick={reset}
        >
          {common.retry}
        </button>
        <Link
          className="rounded-full border border-gray-300 px-6 py-2.5 text-sm font-semibold text-gray-700 transition-colors hover:bg-gray-50 focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:outline-none"
          to="/"
        >
          {common.backHome}
        </Link>
        <Link
          className="rounded-full px-6 py-2.5 text-sm font-semibold text-gray-500 transition-colors hover:text-gray-700 focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:outline-none"
          to="/explorar"
        >
          {common.allBeaches}
        </Link>
      </div>
    </main>
  )
}
