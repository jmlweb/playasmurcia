import type { GoodFor } from '@/lib/stay-bases'

import { FilterChip } from '@/features/listing/filter-controls'
import { inlineLinkClass } from '@/features/planning/links'
import { useMessages } from '@/i18n/locale-context'
import { planningMessages } from '@/i18n/messages/planning'

type NeedFilterProps = {
  /** Needs some zone serves, with how many */
  needs: { goodFor: GoodFor; label: string; count: number }[]
  /** Zones on the page, north to south */
  zones: { id: string; name: string; goodFor: GoodFor[] }[]
  selected: GoodFor | undefined
  onSelect: (need: GoodFor | undefined) => void
  /** Id of the heading that names the group */
  labelledBy: string
}

/** One need at a time: the answer is the list of zones, linked to their slides. */
export function NeedFilter({
  needs,
  zones,
  selected,
  onSelect,
  labelledBy,
}: NeedFilterProps) {
  const matching = selected
    ? zones.filter((zone) => zone.goodFor.includes(selected))
    : zones
  const { needFilter: text } = useMessages(planningMessages)

  return (
    <>
      <div
        aria-labelledby={labelledBy}
        className="flex flex-wrap gap-2"
        role="group"
      >
        {needs.map(({ goodFor, label, count }) => (
          <FilterChip
            key={goodFor}
            count={count}
            label={label}
            pressed={selected === goodFor}
            onToggle={() => {
              onSelect(selected === goodFor ? undefined : goodFor)
            }}
          />
        ))}
      </div>
      <p aria-live="polite" className="mt-4 text-sm text-gray-600">
        {selected ? (
          <>
            {text.matching(matching.length, zones.length)}{' '}
            {matching.map((zone, index) => (
              <span key={zone.id}>
                {index > 0 && ', '}
                <a
                  className={`font-medium text-gray-900 ${inlineLinkClass}`}
                  href={`#${zone.id}`}
                >
                  {zone.name}
                </a>
              </span>
            ))}
            .
          </>
        ) : (
          text.hint
        )}
      </p>
    </>
  )
}
