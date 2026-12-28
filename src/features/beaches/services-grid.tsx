import type { Service } from '@/types/beach'

import { ServiceIcon } from '@/components/ui/icons'
import { useMessages } from '@/i18n/locale-context'
import { beachMessages } from '@/i18n/messages/beach'

type ServicesGridProps = {
  serviceIndices: number[]
  allServices: Service[]
}

export function ServicesGrid({
  serviceIndices,
  allServices,
}: ServicesGridProps) {
  const resolvedServices = serviceIndices
    .map((i) => allServices[i])
    .filter((service) => service !== undefined)
  const { services: messages } = useMessages(beachMessages)

  if (resolvedServices.length === 0) {
    return null
  }

  return (
    <section aria-label={messages.label}>
      <h2 className="mb-4 text-3xl font-normal tracking-tight text-gray-900">
        {messages.heading}
      </h2>
      <ul className="grid grid-cols-2 gap-x-6 gap-y-3 sm:grid-cols-3">
        {resolvedServices.map((service) => (
          <li
            key={service.id}
            className="flex items-center gap-2.5 text-gray-700"
          >
            <ServiceIcon
              className="h-5 w-5 text-ocean-500"
              emoji={service.icon}
              id={service.id}
            />
            <span>{service.name}</span>
          </li>
        ))}
      </ul>
    </section>
  )
}
