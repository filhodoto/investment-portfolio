// Domain models. These are the shapes the UI talks in — services map raw
// Supabase rows onto them, so components never depend on column naming quirks.

export const INVESTMENT_TYPOLOGIES = [
  'T0',
  'T1',
  'T2',
  'T3',
  'T4',
  'T5',
  'T6',
  'T7+',
  'House',
  'Land',
  'Commercial',
  'Other',
] as const
export type InvestmentTypology = (typeof INVESTMENT_TYPOLOGIES)[number]

/** The subset offered by the UI. The database still accepts the other values. */
export const INVESTMENT_TYPOLOGY_OPTIONS = [
  'T0',
  'T1',
  'T2',
  'T3',
  'T4',
  'T5',
] as const satisfies readonly InvestmentTypology[]

export const INVESTMENT_STATUSES = [
  'researching',
  'visiting',
  'due_diligence',
  'offer_made',
  'rejected',
  'purchased',
  'sold',
] as const
export type InvestmentStatus = (typeof INVESTMENT_STATUSES)[number]

export const INVESTMENT_STATUS_LABELS: Record<InvestmentStatus, string> = {
  researching: 'Researching',
  visiting: 'Visited',
  due_diligence: 'Waiting for info',
  offer_made: 'Offer made',
  rejected: 'Offer Rejected',
  purchased: 'Purchased',
  sold: 'Not interested',
}

export const INVESTMENT_STATUS_TONES: Record<InvestmentStatus, string> = {
  researching:
    'bg-slate-100 text-slate-700 ring-slate-200 dark:bg-slate-800 dark:text-slate-300 dark:ring-slate-700',
  visiting: 'bg-sky-100 text-sky-700 ring-sky-200 dark:bg-sky-950 dark:text-sky-300 dark:ring-sky-900',
  due_diligence:
    'bg-violet-100 text-violet-700 ring-violet-200 dark:bg-violet-950 dark:text-violet-300 dark:ring-violet-900',
  offer_made:
    'bg-amber-100 text-amber-800 ring-amber-200 dark:bg-amber-950 dark:text-amber-300 dark:ring-amber-900',
  rejected:
    'bg-rose-100 text-rose-700 ring-rose-200 dark:bg-rose-950 dark:text-rose-300 dark:ring-rose-900',
  purchased:
    'bg-emerald-100 text-emerald-700 ring-emerald-200 dark:bg-emerald-950 dark:text-emerald-300 dark:ring-emerald-900',
  sold: 'bg-slate-100 text-slate-600 ring-slate-200 dark:bg-slate-800 dark:text-slate-400 dark:ring-slate-700',
}

/** Columns the investments table can be sorted by. */
export const INVESTMENT_SORT_FIELDS = ['created_at', 'asking_price', 'expected_earnings'] as const
export type InvestmentSortField = (typeof INVESTMENT_SORT_FIELDS)[number]
export type SortDirection = 'asc' | 'desc'

export interface Lawyer {
  id: string
  user_id: string
  name: string
  email: string | null
  phone: string | null
  office: string | null
  country: string | null
  notes: string | null
  created_at: string
  updated_at: string
}

export interface MortgageBroker {
  id: string
  user_id: string
  name: string
  website: string | null
  country: string | null
  notes: string | null
  created_at: string
  updated_at: string
}

export type MortgageBrokerInput = {
  name: string
  website?: string | null
  country?: string | null
  notes?: string | null
}

export interface EstateAgent {
  id: string
  user_id: string
  name: string
  contact: string | null
  country: string | null
  website: string | null
  office: string | null
  notes: string | null
  created_at: string
  updated_at: string
}

export type EstateAgentInput = {
  name: string
  contact?: string | null
  country?: string | null
  website?: string | null
  office?: string | null
  notes?: string | null
}

export interface InvestmentLawyerRef {
  id: string
  name: string
}

export interface InvestmentEstateAgentRef {
  id: string
  name: string
}

export interface Investment {
  id: string
  user_id: string
  title: string
  address: string | null
  city: string | null
  country: string
  typology: InvestmentTypology
  status: InvestmentStatus
  asking_price: number | null
  purchase_price: number | null
  expected_earnings: number | null
  area_sqm: number | null
  lawyer_id: string | null
  estate_agent_id: string | null
  source_url: string | null
  notes: string | null
  created_at: string
  updated_at: string
  /** Embedded via PostgREST select — present on list/detail queries. */
  lawyer: InvestmentLawyerRef | null
  estate_agent: InvestmentEstateAgentRef | null
}

export type LawyerInput = {
  name: string
  email?: string | null
  phone?: string | null
  office?: string | null
  country?: string | null
  notes?: string | null
}

export type InvestmentInput = {
  title: string
  address?: string | null
  city?: string | null
  country?: string
  typology: InvestmentTypology
  status: InvestmentStatus
  asking_price?: number | null
  purchase_price?: number | null
  expected_earnings?: number | null
  area_sqm?: number | null
  lawyer_id?: string | null
  estate_agent_id?: string | null
  source_url?: string | null
  notes?: string | null
}

export type InvestmentFilters = {
  search: string
  /** Empty = every status. */
  statuses: InvestmentStatus[]
  /** Empty = every typology. */
  typologies: InvestmentTypology[]
  /** Empty = every lawyer. `'none'` selects investments with no lawyer. */
  lawyerIds: string[]
  /** Empty = every estate agent. `'none'` selects investments with no agent. */
  estateAgentIds: string[]
  /** Empty = every country. */
  countries: string[]
  /** Free-text, debounced in the filter bar. Empty string = no bound. */
  minPrice: string
  maxPrice: string
  sort: InvestmentSortField
  direction: SortDirection
}

/** Filter state that actually narrows the result set (sorting is not a filter). */
export type InvestmentFilterCriteria = Pick<
  InvestmentFilters,
  | 'search'
  | 'statuses'
  | 'typologies'
  | 'lawyerIds'
  | 'estateAgentIds'
  | 'countries'
  | 'minPrice'
  | 'maxPrice'
>

export const EMPTY_FILTERS: InvestmentFilters = {
  search: '',
  statuses: [],
  typologies: [],
  lawyerIds: [],
  estateAgentIds: [],
  countries: [],
  minPrice: '',
  maxPrice: '',
  sort: 'created_at',
  direction: 'desc',
}

/** Lawyer filtering is done in memory — the directory is a small reference list. */
export type LawyerFilters = {
  search: string
  countries: string[]
}

export const EMPTY_LAWYER_FILTERS: LawyerFilters = {
  search: '',
  countries: [],
}

/** Mortgage brokers are a small reference list, filtered in memory like lawyers. */
export type MortgageBrokerFilters = {
  search: string
  countries: string[]
}

export const EMPTY_MORTGAGE_BROKER_FILTERS: MortgageBrokerFilters = {
  search: '',
  countries: [],
}

/** Estate agents are filtered in memory like the other reference directories. */
export type EstateAgentFilters = {
  search: string
  countries: string[]
  offices: string[]
}

export const EMPTY_ESTATE_AGENT_FILTERS: EstateAgentFilters = {
  search: '',
  countries: [],
  offices: [],
}

/** Sort fields offered as clickable table headers, with their display labels. */
export const INVESTMENT_SORT_LABELS: Record<InvestmentSortField, string> = {
  created_at: 'Added',
  asking_price: 'Asking',
  expected_earnings: 'Expected',
}
