import { useMemo } from 'react'

import { Button } from '@/components/ui/Button'
import { MultiSelectFilter } from '@/components/ui/MultiSelectFilter'
import { SearchInput } from '@/components/ui/SearchInput'
import { PriceRangeFilter } from '@/features/investments/components/InvestmentFiltersBar/PriceRangeFilter'
import { STATUS_SELECT_OPTIONS, TYPOLOGY_SELECT_OPTIONS } from '@/features/investments/constants'
import { clearInvestmentCriteria, hasInvestmentCriteria } from '@/features/investments/filters'
import type {
  EstateAgent,
  InvestmentFilters,
  InvestmentStatus,
  InvestmentTypology,
  Lawyer,
} from '@/types/models'

export interface InvestmentFiltersBarProps {
  filters: InvestmentFilters
  lawyers: Lawyer[]
  estateAgents: EstateAgent[]
  countries: string[]
  onChange: (patch: Partial<InvestmentFilters>) => void
}

/**
 * Fully controlled: the parent owns the filter state, so the debounce lives in
 * `useInvestmentQueryFilters` and this component needs no effects at all.
 */
export function InvestmentFiltersBar({
  filters,
  lawyers,
  estateAgents,
  countries,
  onChange,
}: InvestmentFiltersBarProps) {
  const lawyerOptions = useMemo(
    () => lawyers.map((lawyer) => ({ value: lawyer.id, label: lawyer.name })),
    [lawyers],
  )

  const estateAgentOptions = useMemo(
    () => estateAgents.map((agent) => ({ value: agent.id, label: agent.name })),
    [estateAgents],
  )

  const countryOptions = useMemo(() => {
    // Keep active selections visible even if no row currently uses that country.
    const values = [
      ...filters.countries.filter((country) => !countries.includes(country)),
      ...countries,
    ]
    return values.map((country) => ({ value: country, label: country }))
  }, [countries, filters.countries])

  return (
    <div className="flex flex-col gap-3 border-b border-slate-200 px-4 py-4 sm:px-5 dark:border-slate-800">
      <SearchInput
        value={filters.search}
        onChange={(search) => onChange({ search })}
        placeholder="Search by title, address or city…"
        aria-label="Search investments"
      />

      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4 xl:grid-cols-8">
        <MultiSelectFilter
          allLabel="All statuses"
          options={STATUS_SELECT_OPTIONS}
          selected={filters.statuses}
          onChange={(values) => onChange({ statuses: values as InvestmentStatus[] })}
        />
        <MultiSelectFilter
          allLabel="All typologies"
          options={TYPOLOGY_SELECT_OPTIONS}
          selected={filters.typologies}
          onChange={(values) => onChange({ typologies: values as InvestmentTypology[] })}
        />
        <MultiSelectFilter
          allLabel="All lawyers"
          options={lawyerOptions}
          selected={filters.lawyerIds}
          onChange={(lawyerIds) => onChange({ lawyerIds })}
          noneOption={{ value: 'none', label: 'No lawyer assigned' }}
        />
        <MultiSelectFilter
          allLabel="All estate agents"
          options={estateAgentOptions}
          selected={filters.estateAgentIds}
          onChange={(estateAgentIds) => onChange({ estateAgentIds })}
          noneOption={{ value: 'none', label: 'No estate agent assigned' }}
        />
        <MultiSelectFilter
          allLabel="All countries"
          options={countryOptions}
          selected={filters.countries}
          onChange={(countries) => onChange({ countries })}
        />

        <div className="lg:col-span-2">
          <PriceRangeFilter
            minPrice={filters.minPrice}
            maxPrice={filters.maxPrice}
            onChange={onChange}
          />
        </div>

        <div className="flex items-center sm:justify-end">
          <Button
            variant="ghost"
            size="sm"
            disabled={!hasInvestmentCriteria(filters)}
            onClick={() => onChange(clearInvestmentCriteria())}
          >
            Clear filters
          </Button>
        </div>
      </div>
    </div>
  )
}
