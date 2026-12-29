import { Link } from '@tanstack/react-router'

import { ResponsiveImage } from '@/components/ui/responsive-image'
import { useMessages } from '@/i18n/locale-context'
import { homeMessages } from '@/i18n/messages/home'

const guides = [
  { to: '/cuando-ir', key: 'whenToGo', photo: 'hero-cuando-ir' },
  { to: '/donde-alojarse', key: 'whereToStay', photo: 'hero-donde-alojarse' },
  { to: '/gr-92', key: 'gr92', photo: 'hero-gr-92' },
] as const

/** Entry points to the trip-planning guides. */
export function PlanningSection() {
  const { planning } = useMessages(homeMessages)

  return (
    <section
      aria-labelledby="planifica-tu-viaje"
      className="mx-auto max-w-7xl px-4 pb-12 sm:px-6 sm:pb-16 lg:px-8 lg:pb-20"
    >
      <h2
        className="mb-6 text-3xl font-normal tracking-tight text-gray-900 sm:text-4xl"
        id="planifica-tu-viaje"
      >
        {planning.title}
      </h2>
      {/* The beach card's shape: compact rows on phones, photo cards from `md` */}
      <ul className="grid gap-3 md:grid-cols-3 md:gap-6 xl:gap-8">
        {guides.map(({ to, key, photo }) => (
          <li key={to} className="grid">
            <Link
              className="group grid grid-cols-[7.5rem_minmax(0,1fr)] overflow-hidden rounded-2xl bg-white shadow-sm ring-1 ring-gray-200/60 transition-all duration-200 ease-out hover:shadow-md hover:ring-ocean-200 focus-visible:ring-2 focus-visible:ring-ocean-500 focus-visible:outline-none md:grid-cols-1 md:grid-rows-[auto_1fr] md:duration-500 md:hover:shadow-lg md:motion-safe:hover:-translate-y-1"
              to={to}
            >
              <div className="relative min-h-28 overflow-hidden bg-ocean-900 md:aspect-2/1 md:min-h-0">
                <ResponsiveImage
                  alt=""
                  baseName={photo}
                  className="absolute inset-0 h-full w-full object-cover transition-transform duration-500 motion-safe:group-hover:scale-105"
                  ext="jpg"
                  thumbSizes="(max-width: 767px) 120px, 400px"
                  variant="thumb"
                />
              </div>
              <div className="px-4 py-3 md:p-6">
                <h3 className="text-base font-semibold text-gray-900 transition-colors group-hover:text-ocean-600 md:text-lg">
                  {planning[key].title}
                </h3>
                <p className="mt-1 text-sm text-pretty text-gray-600">
                  {planning[key].description}
                </p>
              </div>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  )
}
