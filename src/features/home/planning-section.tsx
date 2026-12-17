import { Link } from '@tanstack/react-router'

const guides = [
  {
    to: '/cuando-ir' as const,
    title: 'Cuándo ir',
    description:
      'Temperatura del aire y del mar, lluvia, sol y socorrismo, mes a mes.',
  },
  {
    to: '/donde-alojarse' as const,
    title: 'Dónde alojarse',
    description:
      'Las zonas de la costa comparadas por sus playas, de San Pedro del Pinatar a Águilas.',
  },
  {
    to: '/gr-92' as const,
    title: 'Sendero GR-92',
    description:
      'La costa entera a pie, etapa a etapa, con las playas del camino.',
  },
]

/** Entry points to the trip-planning guides. */
export function PlanningSection() {
  return (
    <section
      aria-labelledby="planifica-tu-viaje"
      className="mx-auto max-w-7xl px-4 pb-12 sm:px-6 sm:pb-16 lg:px-8 lg:pb-20"
    >
      <p className="overline-accent mb-2 text-sm font-semibold tracking-wider text-ocean-600 uppercase">
        Antes de venir
      </p>
      <h2
        className="mb-6 text-3xl font-normal tracking-tight text-gray-900 sm:text-4xl"
        id="planifica-tu-viaje"
      >
        Planifica tu viaje
      </h2>
      <ul className="grid gap-4 md:grid-cols-3">
        {guides.map(({ to, title, description }) => (
          <li key={to}>
            <Link
              className="group block h-full rounded-lg border border-gray-200 bg-white p-5 transition-colors hover:border-ocean-300 focus-visible:ring-2 focus-visible:ring-ocean-500 focus-visible:ring-offset-2 focus-visible:outline-none"
              to={to}
            >
              <span className="block text-lg font-medium text-gray-900 group-hover:text-ocean-700">
                {title}
              </span>
              <span className="mt-1 block text-sm text-gray-600">
                {description}
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  )
}
