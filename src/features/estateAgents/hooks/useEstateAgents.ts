import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'

import { investmentKeys } from '@/features/investments/hooks/useInvestments'
import {
  createEstateAgent,
  deleteEstateAgent,
  getEstateAgent,
  listEstateAgents,
  updateEstateAgent,
} from '@/features/estateAgents/services/estateAgentService'
import type { EstateAgentInput } from '@/types/models'

export const estateAgentKeys = {
  all: ['estateAgents'] as const,
  lists: () => [...estateAgentKeys.all, 'list'] as const,
  list: () => [...estateAgentKeys.lists()] as const,
  details: () => [...estateAgentKeys.all, 'detail'] as const,
  detail: (id: string) => [...estateAgentKeys.details(), id] as const,
}

export function useEstateAgents() {
  return useQuery({
    queryKey: estateAgentKeys.list(),
    queryFn: listEstateAgents,
  })
}

export function useEstateAgent(id: string | undefined) {
  return useQuery({
    queryKey: estateAgentKeys.detail(id ?? ''),
    queryFn: () => getEstateAgent(id as string),
    enabled: Boolean(id),
  })
}

export function useCreateEstateAgent() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (input: EstateAgentInput) => createEstateAgent(input),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: estateAgentKeys.all })
    },
  })
}

export function useUpdateEstateAgent() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: ({ id, input }: { id: string; input: EstateAgentInput }) =>
      updateEstateAgent(id, input),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: estateAgentKeys.all })
      // Embedded estate agent names on investments are now stale.
      void queryClient.invalidateQueries({ queryKey: investmentKeys.all })
    },
  })
}

export function useDeleteEstateAgent() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (id: string) => deleteEstateAgent(id),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: estateAgentKeys.all })
      void queryClient.invalidateQueries({ queryKey: investmentKeys.all })
    },
  })
}
