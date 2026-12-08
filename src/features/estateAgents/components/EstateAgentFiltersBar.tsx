import { Button } from '@/components/ui/Button'
import { MultiSelectFilter } from '@/components/ui/MultiSelectFilter'
import { SearchInput } from '@/components/ui/SearchInput'
import { hasEstateAgentCriteria } from '@/features/estateAgents/filters'
import { EMPTY_ESTATE_AGENT_FILTERS, type EstateAgentFilters } from '@/types/models'

export interface EstateAgentFiltersBarProps {
  filters: EstateAgentFilters
  countries: string[]
  offices: string[]
  onChange: (patch: Partial<EstateAgentFilters>) => void
}

/**
 * Like the other reference directories, estate agents are a small list, so
 * filtering happens in memory on the already-loaded rows (see EstateAgentsPage).
 */
export function EstateAgentFiltersBar({
  filters,
  countries,
  offices,
  onChange,
}: EstateAgentFiltersBarProps) {
  const countryOptions = [
    ...filters.countries.filter((country) => !countries.includes(country)),
    ...countries,
  ].map((country) => ({ value: country, label: country }))

  const officeOptions = [
    ...filters.offices.filter((office) => !offices.includes(office)),
    ...offices,
  ].map((office) => ({ value: office, label: office }))

  return (
    <div className="flex flex-col gap-3 border-b border-slate-200 px-4 py-4 lg:flex-row lg:items-center lg:px-5 dark:border-slate-800">
      <SearchInput
        className="lg:flex-1"
        value={filters.search}
        onChange={(search) => onChange({ search })}
        placeholder="Search by name…"
        aria-label="Search estate agents"
      />

      <div className="flex flex-wrap items-center gap-2">
        <MultiSelectFilter
          className="w-44"
          allLabel="All countries"
          options={countryOptions}
          selected={filters.countries}
          onChange={(nextCountries) => onChange({ countries: nextCountries })}
        />
        <MultiSelectFilter
          className="w-44"
          allLabel="All offices"
          options={officeOptions}
          selected={filters.offices}
          onChange={(nextOffices) => onChange({ offices: nextOffices })}
        />
        <Button
          variant="ghost"
          size="sm"
          disabled={!hasEstateAgentCriteria(filters)}
          onClick={() => onChange({ ...EMPTY_ESTATE_AGENT_FILTERS })}
        >
          Clear
        </Button>
      </div>
    </div>
  )
}
