import type { ReactNode } from 'react'

import { useLocale } from '@/i18n/locale-context'
import { listingMessages } from '@/i18n/messages/listing'
import {
  AccessDifficultyMessages,
  type BeachSearchParams,
  countActiveFilters,
  NeedFilterKeys,
  NeedFilterMessages,
  OccupancyMessages,
} from '@/lib/beach-filters'

import {
  AccessValues,
  FilterChip,
  OccupancyValues,
  SegmentedFilter,
  toggleValue,
} from './filter-controls'

type ChipFilterBarProps = {
  filters: BeachSearchParams
  onChange: (filters: BeachSearchParams) => void
}

const groupLabelClass = 'mb-1.5 block text-sm font-medium text-gray-900'

/** The segmented control names its own group, so the visible label is hidden from it. */
function LevelGroup({
  label,
  children,
}: {
  label: string
  children: ReactNode
}) {
  return (
    <div>
      <span aria-hidden="true" className={groupLabelClass}>
        {label}
      </span>
      {children}
    </div>
  )
}

function ChipGroup({
  label,
  children,
}: {
  label: string
  children: ReactNode
}) {
  return (
    <div aria-label={label} role="group">
      <span aria-hidden="true" className={groupLabelClass}>
        {label}
      </span>
      <div className="flex flex-wrap gap-2">{children}</div>
    </div>
  )
}

// Horizontal counterpart of the explorer sidebar for pages whose beaches are
// already scoped (e.g. one municipality), so it has no Municipio group.
export function ChipFilterBar({ filters, onChange }: ChipFilterBarProps) {
  const activeCount = countActiveFilters(filters)
  const locale = useLocale()
  const { chipBar, filterPanel } = listingMessages[locale]

  return (
    <div className="mb-6 flex flex-col gap-4 rounded-2xl bg-white p-4 ring-1 ring-gray-200/60">
      <div className="grid gap-3 md:grid-cols-2 md:gap-6">
        <LevelGroup label={filterPanel.access}>
          <SegmentedFilter
            label={filterPanel.access}
            options={AccessValues.map((value) => ({
              value,
              label: filterPanel.accessShort[value],
              title: AccessDifficultyMessages[locale][value],
            }))}
            selected={filters.accessDifficulty ?? []}
            onToggle={(value) => {
              onChange({
                ...filters,
                accessDifficulty: toggleValue(filters.accessDifficulty, value),
              })
            }}
          />
        </LevelGroup>
        <LevelGroup label={filterPanel.summerOccupancy}>
          <SegmentedFilter
            label={filterPanel.summerOccupancy}
            options={OccupancyValues.map((value) => ({
              value,
              label: filterPanel.occupancyShort[value],
              title: OccupancyMessages[locale][value],
            }))}
            selected={filters.occupancy ?? []}
            onToggle={(value) => {
              onChange({
                ...filters,
                occupancy: toggleValue(filters.occupancy, value),
              })
            }}
          />
        </LevelGroup>
      </div>
      <ChipGroup label={chipBar.needs}>
        {NeedFilterKeys.map((key) => (
          <FilterChip
            key={key}
            label={NeedFilterMessages[locale][key]}
            pressed={Boolean(filters[key])}
            onToggle={() => {
              onChange({ ...filters, [key]: filters[key] ? undefined : true })
            }}
          />
        ))}
      </ChipGroup>
      {activeCount > 0 && (
        <button
          className="self-start rounded text-sm text-ocean-600 underline underline-offset-2 hover:no-underline focus-visible:ring-2 focus-visible:ring-ocean-500 focus-visible:outline-none"
          type="button"
          onClick={() => {
            onChange({})
          }}
        >
          {chipBar.clear(activeCount)}
        </button>
      )}
    </div>
  )
}
