import { supabase } from '@/lib/supabaseClient'
import { sanitizeSearchTerm, toNullableNumber } from '@/lib/utils'
import type { Investment, InvestmentFilters, InvestmentInput } from '@/types/models'

const TABLE = 'investments'

/** Embeds the linked lawyer and estate agent so lists can show names without extra queries. */
const SELECT = '*, lawyer:lawyers(id, name), estate_agent:estate_agents(id, name)'

export async function listInvestments(filters: InvestmentFilters): Promise<Investment[]> {
  let query = supabase.from(TABLE).select(SELECT)

  const term = sanitizeSearchTerm(filters.search)
  if (term) {
    query = query.or(`title.ilike.%${term}%,address.ilike.%${term}%,city.ilike.%${term}%`)
  }
  if (filters.typologies.length > 0) {
    query = query.in('typology', filters.typologies)
  }
  if (filters.statuses.length > 0) {
    query = query.in('status', filters.statuses)
  }

  // Lawyer supports multiple selections. An empty selection means "any lawyer";
  // the `'none'` sentinel matches investments without a lawyer.
  if (filters.lawyerIds.length > 0) {
    const includesNone = filters.lawyerIds.includes('none')
    const lawyerIds = filters.lawyerIds.filter((value) => value !== 'none')

    if (includesNone && lawyerIds.length > 0) {
      query = query.or(`lawyer_id.is.null,lawyer_id.in.(${lawyerIds.join(',')})`)
    } else if (includesNone) {
      query = query.is('lawyer_id', null)
    } else {
      query = query.in('lawyer_id', lawyerIds)
    }
  }

  // Estate agents support multi-select. An empty selection means "any agent";
  // the `'none'` sentinel matches investments without an agent.
  if (filters.estateAgentIds.length > 0) {
    const includesNone = filters.estateAgentIds.includes('none')
    const agentIds = filters.estateAgentIds.filter((value) => value !== 'none')

    if (includesNone && agentIds.length > 0) {
      query = query.or(`estate_agent_id.is.null,estate_agent_id.in.(${agentIds.join(',')})`)
    } else if (includesNone) {
      query = query.is('estate_agent_id', null)
    } else {
      query = query.in('estate_agent_id', agentIds)
    }
  }

  if (filters.countries.length > 0) {
    query = query.in('country', filters.countries)
  }

  // Price range applies to the asking price. Rows without one are excluded,
  // which is the intuitive behaviour for "show me deals between X and Y".
  const minPrice = toNullableNumber(filters.minPrice)
  const maxPrice = toNullableNumber(filters.maxPrice)
  if (minPrice !== null) query = query.gte('asking_price', minPrice)
  if (maxPrice !== null) query = query.lte('asking_price', maxPrice)

  query = query.order(filters.sort, { ascending: filters.direction === 'asc' })
  // Stable tie-breaker so equal prices keep a predictable order.
  if (filters.sort !== 'created_at') {
    query = query.order('created_at', { ascending: false })
  }

  const { data, error } = await query
  if (error) throw error
  return (data ?? []) as Investment[]
}

/** Distinct countries across every investment — powers the country dropdown. */
export async function listInvestmentCountries(): Promise<string[]> {
  const { data, error } = await supabase.from(TABLE).select('country').order('country')
  if (error) throw error

  const seen = new Set<string>()
  for (const row of data ?? []) {
    if (row.country) seen.add(row.country)
  }
  return [...seen].sort((a, b) => a.localeCompare(b))
}

export async function getInvestment(id: string): Promise<Investment> {
  const { data, error } = await supabase.from(TABLE).select(SELECT).eq('id', id).single()
  if (error) throw error
  return data as Investment
}

export async function createInvestment(input: InvestmentInput): Promise<Investment> {
  const { data, error } = await supabase.from(TABLE).insert(input).select(SELECT).single()
  if (error) throw error
  return data as Investment
}

export async function updateInvestment(id: string, input: InvestmentInput): Promise<Investment> {
  const { data, error } = await supabase
    .from(TABLE)
    .update(input)
    .eq('id', id)
    .select(SELECT)
    .single()
  if (error) throw error
  return data as Investment
}

export async function deleteInvestment(id: string): Promise<void> {
  const { error } = await supabase.from(TABLE).delete().eq('id', id)
  if (error) throw error
}

/** Bulk-link (or unlink) investments from the estate agent detail page. */
export async function assignEstateAgentToInvestments(
  investmentIds: string[],
  estateAgentId: string | null,
): Promise<void> {
  if (investmentIds.length === 0) return
  const { error } = await supabase
    .from(TABLE)
    .update({ estate_agent_id: estateAgentId })
    .in('id', investmentIds)
  if (error) throw error
}
