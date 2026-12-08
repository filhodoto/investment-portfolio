import {
  INVESTMENT_STATUS_LABELS,
  INVESTMENT_STATUSES,
  INVESTMENT_TYPOLOGY_OPTIONS,
} from '@/types/models'

/** Options for a `required` select — no "all" entry. */
export const STATUS_SELECT_OPTIONS = INVESTMENT_STATUSES.map((status) => ({
  value: status,
  label: INVESTMENT_STATUS_LABELS[status],
}))

/** The UI only offers T0–T5; multi-select filters reuse the same list. */
export const TYPOLOGY_SELECT_OPTIONS = INVESTMENT_TYPOLOGY_OPTIONS.map((typology) => ({
  value: typology,
  label: typology,
}))
