import {
  EMPTY_FILTERS,
  type InvestmentFilterCriteria,
  type InvestmentFilters,
} from '@/types/models'

/** The criteria a "Clear filters" action resets. Sorting is intentionally excluded. */
const EMPTY_CRITERIA: InvestmentFilterCriteria = {
  search: EMPTY_FILTERS.search,
  statuses: EMPTY_FILTERS.statuses,
  typologies: EMPTY_FILTERS.typologies,
  lawyerIds: EMPTY_FILTERS.lawyerIds,
  estateAgentIds: EMPTY_FILTERS.estateAgentIds,
  countries: EMPTY_FILTERS.countries,
  minPrice: EMPTY_FILTERS.minPrice,
  maxPrice: EMPTY_FILTERS.maxPrice,
}

/** A patch that resets every filter criterion while preserving the chosen sort. */
export function clearInvestmentCriteria(): Partial<InvestmentFilters> {
  return { ...EMPTY_CRITERIA }
}

export function hasInvestmentCriteria(filters: InvestmentFilters): boolean {
  return (
    filters.search !== EMPTY_CRITERIA.search ||
    filters.statuses.length > 0 ||
    filters.typologies.length > 0 ||
    filters.lawyerIds.length > 0 ||
    filters.estateAgentIds.length > 0 ||
    filters.countries.length > 0 ||
    filters.minPrice !== EMPTY_CRITERIA.minPrice ||
    filters.maxPrice !== EMPTY_CRITERIA.maxPrice
  )
}
