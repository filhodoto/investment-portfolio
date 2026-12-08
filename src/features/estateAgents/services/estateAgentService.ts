import { supabase } from '@/lib/supabaseClient'
import type { EstateAgent, EstateAgentInput } from '@/types/models'

const TABLE = 'estate_agents'

export async function listEstateAgents(): Promise<EstateAgent[]> {
  const { data, error } = await supabase.from(TABLE).select('*').order('name', { ascending: true })
  if (error) throw error
  return (data ?? []) as EstateAgent[]
}

export async function getEstateAgent(id: string): Promise<EstateAgent> {
  const { data, error } = await supabase.from(TABLE).select('*').eq('id', id).single()
  if (error) throw error
  return data as EstateAgent
}

export async function createEstateAgent(input: EstateAgentInput): Promise<EstateAgent> {
  const { data, error } = await supabase.from(TABLE).insert(input).select('*').single()
  if (error) throw error
  return data as EstateAgent
}

export async function updateEstateAgent(
  id: string,
  input: EstateAgentInput,
): Promise<EstateAgent> {
  const { data, error } = await supabase.from(TABLE).update(input).eq('id', id).select('*').single()
  if (error) throw error
  return data as EstateAgent
}

/** Investments keep working after an estate agent is removed: the FK is `on delete set null`. */
export async function deleteEstateAgent(id: string): Promise<void> {
  const { error } = await supabase.from(TABLE).delete().eq('id', id)
  if (error) throw error
}
