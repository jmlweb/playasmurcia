import type { JSX } from 'react'

import type { Certification } from '@/types/beach'

import { BlueFlagCertIcon, LeafIcon } from '@/components/ui/icons'
import { useMessages } from '@/i18n/locale-context'
import { beachMessages } from '@/i18n/messages/beach'
import {
  getCertificationSeasonYear,
  isCertificationSeasonOld,
} from '@/lib/certification-seasons'

// Names and descriptions live in the message module, per language
const CertificationConfig: Record<
  Certification,
  {
    icon: (p: { className?: string }) => JSX.Element
  }
> = {
  'blue-flag': {
    icon: BlueFlagCertIcon,
  },
  'q-quality': {
    icon: ({ className }) => (
      <span
        aria-hidden="true"
        className={`flex h-5 w-5 shrink-0 items-center justify-center text-sm font-bold ${className ?? ''}`}
      >
        Q
      </span>
    ),
  },
  ecoplayas: {
    icon: LeafIcon,
  },
}

type CertificationsBadgeProps = {
  certifications: Certification[]
}

export function CertificationsBadge({
  certifications,
}: CertificationsBadgeProps) {
  const { certifications: messages } = useMessages(beachMessages)
  if (certifications.length === 0) {
    return null
  }

  return (
    <section aria-label={messages.heading}>
      <h2 className="mb-4 text-3xl font-normal tracking-tight text-gray-900">
        {messages.heading}
      </h2>
      <ul className="space-y-3">
        {certifications.map((cert) => {
          const config = CertificationConfig[cert]
          const seasonYear = getCertificationSeasonYear(cert)
          return (
            <li
              key={cert}
              className="flex max-w-[58ch] items-start gap-2.5 text-gray-900"
            >
              <config.icon className="mt-0.5 h-5 w-5 shrink-0 text-ocean-600" />
              <div>
                <p className="text-sm font-semibold">{messages.names[cert]}</p>
                {seasonYear !== undefined && (
                  <p className="text-xs font-medium text-gray-700">
                    {isCertificationSeasonOld(cert)
                      ? messages.oldSeason(seasonYear)
                      : messages.season(seasonYear)}
                  </p>
                )}
                <p className="text-sm text-pretty text-gray-600">
                  {messages.descriptions[cert]}
                </p>
              </div>
            </li>
          )
        })}
      </ul>
    </section>
  )
}
