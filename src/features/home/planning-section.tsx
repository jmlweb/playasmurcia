import { Link } from '@tanstack/react-router'

import { useMessages } from '@/i18n/locale-context'
import { homeMessages } from '@/i18n/messages/home'

const guides = [
  { to: '/cuando-ir', key: 'whenToGo' },
  { to: '/donde-alojarse', key: 'whereToStay' },
  { to: '/gr-92', key: 'gr92' },
] as const

/** Entry points to the trip-planning guides. */
export function PlanningSection() {
  const { planning } = useMessages(homeMessages)

  return (
    <section
      aria-labelledby="planifica-tu-viaje"
      className="mx-auto max-w-7xl px-4 pb-12 sm:px-6 sm:pb-16 lg:px-8 lg:pb-20"
    >
      <p className="overline-accent mb-2 text-sm font-semibold tracking-wider text-ocean-600 uppercase">
        {planning.eyebrow}
      </p>
      <h2
        className="mb-6 text-3xl font-normal tracking-tight text-gray-900 sm:text-4xl"
        id="planifica-tu-viaje"
      >
        {planning.title}
      </h2>
      <ul className="grid gap-4 md:grid-cols-3">
        {guides.map(({ to, key }) => (
          <li key={to}>
            <Link
              className="group block h-full rounded-lg border border-gray-200 bg-white p-5 transition-colors hover:border-ocean-300 focus-visible:ring-2 focus-visible:ring-ocean-500 focus-visible:ring-offset-2 focus-visible:outline-none"
              to={to}
            >
              <span className="block text-lg font-medium text-gray-900 group-hover:text-ocean-700">
                {planning[key].title}
              </span>
              <span className="mt-1 block text-sm text-gray-600">
                {planning[key].description}
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  )
}
