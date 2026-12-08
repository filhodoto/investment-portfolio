import type { EstateAgent, EstateAgentFilters, Investment } from '@/types/models'

/** Estate agents are a small reference list, so filtering happens in memory. */
export function hasEstateAgentCriteria(filters: EstateAgentFilters): boolean {
  return filters.search !== '' || filters.countries.length > 0 || filters.offices.length > 0
}

export function filterEstateAgents(
  agents: EstateAgent[],
  filters: EstateAgentFilters,
): EstateAgent[] {
  const term = filters.search.trim().toLowerCase()

  return agents.filter((agent) => {
    if (
      filters.countries.length > 0 &&
      (!agent.country || !filters.countries.includes(agent.country))
    ) {
      return false
    }
    if (filters.offices.length > 0 && (!agent.office || !filters.offices.includes(agent.office))) {
      return false
    }
    if (!term) return true

    const haystack: Array<string | null> = [
      agent.name,
      agent.contact,
      agent.office,
      agent.country,
      agent.website,
    ]
    return haystack.some((value) => value !== null && value.toLowerCase().includes(term))
  })
}

/** Distinct countries across every agent — powers the country dropdown. */
export function collectEstateAgentCountries(agents: EstateAgent[]): string[] {
  const seen = new Set<string>()
  for (const agent of agents) {
    if (agent.country) seen.add(agent.country)
  }
  return [...seen].sort((a, b) => a.localeCompare(b))
}

/** Distinct offices across every agent — powers the office dropdown. */
export function collectEstateAgentOffices(agents: EstateAgent[]): string[] {
  const seen = new Set<string>()
  for (const agent of agents) {
    if (agent.office) seen.add(agent.office)
  }
  return [...seen].sort((a, b) => a.localeCompare(b))
}

/** estate agent id -> investments linked to them, in the investment list order. */
export function groupInvestmentsByEstateAgent(
  investments: Investment[],
): Map<string, Investment[]> {
  const groups = new Map<string, Investment[]>()
  for (const investment of investments) {
    if (!investment.estate_agent_id) continue
    const group = groups.get(investment.estate_agent_id)
    if (group) {
      group.push(investment)
    } else {
      groups.set(investment.estate_agent_id, [investment])
    }
  }
  return groups
}
