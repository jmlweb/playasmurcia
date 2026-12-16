import type { ReactNode } from 'react'

export type BandTone = 'sand' | 'wet' | 'night'

const surfaceClass: Record<BandTone, string> = {
  sand: 'bg-sand-50',
  wet: 'bg-sand-100',
  night: 'bg-ocean-900',
}

const titleClass: Record<BandTone, string> = {
  sand: 'text-gray-900',
  wet: 'text-gray-900',
  night: 'text-white',
}

const leadClass: Record<BandTone, string> = {
  sand: 'text-gray-700',
  wet: 'text-gray-700',
  night: 'text-ocean-100',
}

type BandProps = {
  children?: ReactNode
  tone?: BandTone
  /** Id of the heading that names the band: the one rendered here, or one inside `children` */
  labelledBy: string
  /** Omit when `children` carry their own heading */
  title?: string
  lead?: ReactNode
  /** Anchor target, when the band is linked to from elsewhere */
  id?: string
  className?: string
}

/** One full-bleed slide of a guide page: one idea, one heading. */
export function Band({
  children,
  tone = 'sand',
  labelledBy,
  title,
  lead,
  id,
  className = '',
}: BandProps) {
  return (
    <section
      aria-labelledby={labelledBy}
      className={`${surfaceClass[tone]} ${className}`}
      id={id}
    >
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 sm:py-16 lg:px-8 lg:py-20">
        {title && (
          <h2
            className={`text-3xl font-normal tracking-tight text-balance sm:text-4xl lg:text-5xl ${titleClass[tone]}`}
            id={labelledBy}
          >
            {title}
          </h2>
        )}
        {lead && (
          <p className={`mt-3 max-w-2xl text-lg ${leadClass[tone]}`}>{lead}</p>
        )}
        {children && (
          <div className={title ? 'mt-8 lg:mt-10' : ''}>{children}</div>
        )}
      </div>
    </section>
  )
}
