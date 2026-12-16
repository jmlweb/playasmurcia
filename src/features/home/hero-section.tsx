import { Link } from '@tanstack/react-router'

import { PageHero } from '@/components/layout/page-hero'
import { AskBar } from '@/features/ask/ask-bar'
import { pictureUrl } from '@/lib/images'

export function HeroSection({ totalBeaches }: { totalBeaches: number }) {
  return (
    <PageHero
      backgroundAlt="Vista aérea de la costa de Murcia"
      backgroundImage={pictureUrl('hero.png')}
      imageHeight={768}
      imageWidth={1408}
      optimizedMaxWidth={2816}
      optimizedName="hero"
      size="home"
    >
      <p className="animate-fade-up mb-3 text-xs font-semibold tracking-[0.2em] text-white uppercase sm:text-sm">
        Costa Cálida &middot; Región de Murcia
      </p>
      <h1 className="animate-fade-up mb-3 text-4xl font-normal tracking-tight text-balance text-white [animation-delay:75ms] sm:text-5xl lg:text-6xl">
        Playas de la Región de Murcia
      </h1>
      <p className="animate-fade-up mb-5 max-w-2xl text-lg leading-relaxed text-ocean-100 [animation-delay:150ms] sm:mb-6 sm:text-xl">
        <b>{totalBeaches}</b> playas entre el Mediterráneo y el Mar Menor.
      </p>
      <div className="animate-fade-up mb-2 [animation-delay:225ms] sm:mb-4">
        <AskBar />
      </div>
      {/* Text links, not buttons: the ask bar is the hero's one primary action */}
      <div className="animate-fade-up flex flex-wrap items-center gap-x-6 [animation-delay:300ms]">
        <Link
          className="inline-flex min-h-11 items-center gap-1.5 rounded text-sm font-semibold text-white underline decoration-white/50 underline-offset-4 transition-colors hover:decoration-white focus-visible:ring-2 focus-visible:ring-white/70 focus-visible:outline-none sm:min-h-0 sm:text-base"
          to="/explorar"
        >
          Todas las playas
          <svg
            aria-hidden="true"
            className="arrow-nudge h-4 w-4"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path
              d="M17 8l4 4m0 0l-4 4m4-4H3"
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
            />
          </svg>
        </Link>
        <Link
          className="inline-flex min-h-11 items-center gap-1.5 rounded text-sm font-semibold text-white underline decoration-white/50 underline-offset-4 transition-colors hover:decoration-white focus-visible:ring-2 focus-visible:ring-white/70 focus-visible:outline-none sm:min-h-0 sm:text-base"
          to="/colecciones"
        >
          Ver colecciones
        </Link>
      </div>
    </PageHero>
  )
}
