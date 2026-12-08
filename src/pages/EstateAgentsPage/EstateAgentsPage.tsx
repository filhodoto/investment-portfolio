import { useMemo, useState } from 'react'

import { PageHeader } from '@/components/layout/PageHeader'
import { Alert } from '@/components/ui/Alert'
import { Button } from '@/components/ui/Button'
import { Card } from '@/components/ui/Card'
import { EmptyState } from '@/components/ui/EmptyState'
import { ErrorState } from '@/components/ui/ErrorState'
import { ConfirmDialog, Modal } from '@/components/ui/Modal'
import { LoadingState } from '@/components/ui/Spinner'
import { EstateAgentFiltersBar } from '@/features/estateAgents/components/EstateAgentFiltersBar'
import { EstateAgentForm } from '@/features/estateAgents/components/EstateAgentForm'
import {
  collectEstateAgentCountries,
  collectEstateAgentOffices,
  filterEstateAgents,
  groupInvestmentsByEstateAgent,
  hasEstateAgentCriteria,
} from '@/features/estateAgents/filters'
import {
  useCreateEstateAgent,
  useDeleteEstateAgent,
  useEstateAgents,
  useUpdateEstateAgent,
} from '@/features/estateAgents/hooks/useEstateAgents'
import {
  useAssignEstateAgentToInvestments,
  useInvestments,
} from '@/features/investments/hooks/useInvestments'
import { toErrorMessage } from '@/lib/utils'
import { EstateAgentTable } from '@/pages/EstateAgentsPage/EstateAgentTable'
import {
  EMPTY_ESTATE_AGENT_FILTERS,
  EMPTY_FILTERS,
  type EstateAgent,
  type EstateAgentFilters,
  type EstateAgentInput,
} from '@/types/models'

export function EstateAgentsPage() {
  const { data: agents, isLoading, isError, error, refetch } = useEstateAgents()
  const { data: investments = [] } = useInvestments(EMPTY_FILTERS)

  const createAgent = useCreateEstateAgent()
  const updateAgent = useUpdateEstateAgent()
  const deleteAgent = useDeleteEstateAgent()
  const assignEstateAgent = useAssignEstateAgentToInvestments()

  const [filters, setFilters] = useState<EstateAgentFilters>(EMPTY_ESTATE_AGENT_FILTERS)
  const [editing, setEditing] = useState<EstateAgent | null>(null)
  const [isFormOpen, setFormOpen] = useState(false)
  const [pendingDelete, setPendingDelete] = useState<EstateAgent | null>(null)
  const [actionError, setActionError] = useState<string | null>(null)

  const investmentsByAgent = useMemo(
    () => groupInvestmentsByEstateAgent(investments),
    [investments],
  )
  const countries = useMemo(() => collectEstateAgentCountries(agents ?? []), [agents])
  const offices = useMemo(() => collectEstateAgentOffices(agents ?? []), [agents])
  const visibleAgents = useMemo(
    () => filterEstateAgents(agents ?? [], filters),
    [agents, filters],
  )

  // Investments for the agent currently open in the edit modal.
  const editingLinkedInvestments = useMemo(
    () =>
      editing ? investments.filter((investment) => investment.estate_agent_id === editing.id) : [],
    [investments, editing],
  )
  const editingAvailableInvestments = useMemo(
    () =>
      editing ? investments.filter((investment) => investment.estate_agent_id !== editing.id) : [],
    [investments, editing],
  )

  const handleAddInvestments = async (investmentIds: string[]) => {
    if (!editing) return
    await assignEstateAgent.mutateAsync({ investmentIds, estateAgentId: editing.id })
  }

  const handleRemoveInvestment = async (investmentId: string) => {
    await assignEstateAgent.mutateAsync({ investmentIds: [investmentId], estateAgentId: null })
  }

  const hasCriteria = hasEstateAgentCriteria(filters)

  const openCreate = () => {
    setActionError(null)
    setEditing(null)
    setFormOpen(true)
  }

  const openEdit = (agent: EstateAgent) => {
    setActionError(null)
    setEditing(agent)
    setFormOpen(true)
  }

  const closeForm = () => {
    setFormOpen(false)
    setEditing(null)
  }

  const handleSubmit = async (input: EstateAgentInput) => {
    setActionError(null)
    if (editing) {
      await updateAgent.mutateAsync({ id: editing.id, input })
    } else {
      await createAgent.mutateAsync(input)
    }
    closeForm()
  }

  const handleConfirmDelete = async () => {
    if (!pendingDelete) return
    setActionError(null)
    try {
      await deleteAgent.mutateAsync(pendingDelete.id)
    } catch (deleteError) {
      setActionError(toErrorMessage(deleteError))
    } finally {
      setPendingDelete(null)
    }
  }

  return (
    <>
      <PageHeader
        title="Estate Agents"
        description="The estate agents you work with. Link them to investments to keep track of who is on what."
        actions={<Button onClick={openCreate}>New estate agent</Button>}
      />

      {actionError && <Alert className="mb-4">{actionError}</Alert>}

      <Card>
        <EstateAgentFiltersBar
          filters={filters}
          countries={countries}
          offices={offices}
          onChange={(patch) => setFilters((previous) => ({ ...previous, ...patch }))}
        />

        {isLoading ? (
          <LoadingState label="Loading estate agents…" />
        ) : isError ? (
          <ErrorState description={toErrorMessage(error)} onRetry={() => void refetch()} />
        ) : visibleAgents.length === 0 ? (
          <EmptyState
            title={hasCriteria ? 'No estate agents match your filters' : 'No estate agents yet'}
            description={
              hasCriteria
                ? 'Try a different name, country or office.'
                : 'Add the estate agents you work with so you can attach them to deals.'
            }
            actionLabel={hasCriteria ? undefined : 'Add an estate agent'}
            onAction={hasCriteria ? undefined : openCreate}
          />
        ) : (
          <EstateAgentTable
            agents={visibleAgents}
            totalCount={agents?.length ?? 0}
            investmentsByAgent={investmentsByAgent}
            onEdit={openEdit}
            onDelete={setPendingDelete}
          />
        )}
      </Card>

      <Modal
        open={isFormOpen}
        onClose={closeForm}
        title={editing ? 'Edit estate agent' : 'New estate agent'}
        description={editing ? editing.name : 'Add an estate agent to your directory.'}
      >
        <EstateAgentForm
          agent={editing}
          submitting={createAgent.isPending || updateAgent.isPending}
          submitLabel={editing ? 'Save changes' : 'Create estate agent'}
          onSubmit={handleSubmit}
          onCancel={closeForm}
          linkedInvestments={editingLinkedInvestments}
          availableInvestments={editingAvailableInvestments}
          onAddInvestments={handleAddInvestments}
          onRemoveInvestment={handleRemoveInvestment}
          investmentsSubmitting={assignEstateAgent.isPending}
        />
      </Modal>

      <ConfirmDialog
        open={Boolean(pendingDelete)}
        title="Delete estate agent"
        message={
          <>
            Delete <strong>{pendingDelete?.name}</strong>? Investments linked to them will keep their
            details but lose the estate agent association.
          </>
        }
        loading={deleteAgent.isPending}
        onConfirm={() => void handleConfirmDelete()}
        onCancel={() => setPendingDelete(null)}
      />
    </>
  )
}
