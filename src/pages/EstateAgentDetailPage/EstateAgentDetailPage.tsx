import { useMemo, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'

import { ArrowLeftIcon } from '@/components/icons'
import { PageHeader } from '@/components/layout/PageHeader'
import { Alert } from '@/components/ui/Alert'
import { Button } from '@/components/ui/Button'
import { Card, CardBody, CardHeader } from '@/components/ui/Card'
import { ErrorState } from '@/components/ui/ErrorState'
import { Markdown } from '@/components/ui/Markdown'
import { ConfirmDialog, Modal } from '@/components/ui/Modal'
import { LoadingState } from '@/components/ui/Spinner'
import { getContactHref } from '@/features/estateAgents/contact'
import { EstateAgentForm } from '@/features/estateAgents/components/EstateAgentForm'
import {
  useDeleteEstateAgent,
  useEstateAgent,
  useUpdateEstateAgent,
} from '@/features/estateAgents/hooks/useEstateAgents'
import { useAssignEstateAgentToInvestments, useInvestments } from '@/features/investments/hooks/useInvestments'
import { formatDate, toErrorMessage } from '@/lib/utils'
import { AddInvestmentsDialog } from '@/pages/EstateAgentDetailPage/AddInvestmentsDialog'
import { DetailRow } from '@/pages/InvestmentDetailPage/DetailRow'
import { EMPTY_FILTERS, type EstateAgentInput } from '@/types/models'

export function EstateAgentDetailPage() {
  const { id } = useParams<{ id: string }>()
  const navigate = useNavigate()

  const { data: agent, isLoading, isError, error, refetch } = useEstateAgent(id)
  const { data: investments = [] } = useInvestments(EMPTY_FILTERS)
  const updateAgent = useUpdateEstateAgent()
  const deleteAgent = useDeleteEstateAgent()
  const assignEstateAgent = useAssignEstateAgentToInvestments()

  const [isFormOpen, setFormOpen] = useState(false)
  const [isConfirmOpen, setConfirmOpen] = useState(false)
  const [isAddOpen, setAddOpen] = useState(false)
  const [selectedInvestmentIds, setSelectedInvestmentIds] = useState<string[]>([])
  const [actionError, setActionError] = useState<string | null>(null)
  const [addError, setAddError] = useState<string | null>(null)

  const linkedInvestments = useMemo(
    () => investments.filter((investment) => investment.estate_agent_id === id),
    [investments, id],
  )

  if (isLoading) return <LoadingState label="Loading estate agent…" />

  if (isError || !agent) {
    return (
      <ErrorState
        title="Estate agent not found"
        description={error ? toErrorMessage(error) : 'This estate agent may have been deleted.'}
        onRetry={() => void refetch()}
      />
    )
  }

  const contactHref = getContactHref(agent.contact)

  // Every investment not already attached to this agent is a candidate.
  const availableInvestments = investments.filter(
    (investment) => investment.estate_agent_id !== agent.id,
  )

  const openAddInvestments = () => {
    setAddError(null)
    setSelectedInvestmentIds([])
    setAddOpen(true)
  }

  const closeAddInvestments = () => {
    setAddOpen(false)
    setSelectedInvestmentIds([])
  }

  const toggleInvestment = (investmentId: string) => {
    setSelectedInvestmentIds((previous) =>
      previous.includes(investmentId)
        ? previous.filter((id) => id !== investmentId)
        : [...previous, investmentId],
    )
  }

  const handleLinkInvestments = async () => {
    if (selectedInvestmentIds.length === 0) return
    setAddError(null)
    try {
      await assignEstateAgent.mutateAsync({
        investmentIds: selectedInvestmentIds,
        estateAgentId: agent.id,
      })
      closeAddInvestments()
    } catch (linkError) {
      setAddError(toErrorMessage(linkError))
    }
  }

  const handleSubmit = async (input: EstateAgentInput) => {
    setActionError(null)
    await updateAgent.mutateAsync({ id: agent.id, input })
    setFormOpen(false)
  }

  const handleDelete = async () => {
    setActionError(null)
    try {
      await deleteAgent.mutateAsync(agent.id)
      void navigate('/estate-agents', { replace: true })
    } catch (deleteError) {
      setActionError(toErrorMessage(deleteError))
      setConfirmOpen(false)
    }
  }

  return (
    <>
      <Link
        to="/estate-agents"
        className="mb-4 inline-flex items-center gap-1 text-sm text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-slate-200"
      >
        <ArrowLeftIcon className="size-4" />
        All estate agents
      </Link>

      <PageHeader
        title={agent.name}
        description={
          [agent.office, agent.country].filter(Boolean).join(', ') || 'No location recorded'
        }
        actions={
          <>
            <Button variant="secondary" onClick={() => setFormOpen(true)}>
              Edit
            </Button>
            <Button variant="danger" onClick={() => setConfirmOpen(true)}>
              Delete
            </Button>
          </>
        }
      />

      {actionError && <Alert className="mb-4">{actionError}</Alert>}

      <div className="grid gap-5 lg:grid-cols-3">
        <Card className="lg:col-span-2">
          <CardHeader title="Agency details" />
          <CardBody>
            <dl className="grid gap-x-8 sm:grid-cols-2">
              <DetailRow label="Contact">
                {agent.contact ? (
                  contactHref ? (
                    <a
                      href={contactHref}
                      className="text-indigo-600 hover:text-indigo-500 dark:text-indigo-400 dark:hover:text-indigo-300"
                    >
                      {agent.contact}
                    </a>
                  ) : (
                    agent.contact
                  )
                ) : (
                  '—'
                )}
              </DetailRow>
              <DetailRow label="Country">{agent.country ?? '—'}</DetailRow>
              <DetailRow label="Office">{agent.office ?? '—'}</DetailRow>
              <DetailRow label="Website">
                {agent.website ? (
                  <a
                    href={agent.website}
                    target="_blank"
                    rel="noreferrer"
                    className="text-indigo-600 hover:text-indigo-500 dark:text-indigo-400 dark:hover:text-indigo-300"
                  >
                    {agent.website}
                  </a>
                ) : (
                  '—'
                )}
              </DetailRow>
              <DetailRow label="Added">{formatDate(agent.created_at)}</DetailRow>
              <DetailRow label="Last updated">{formatDate(agent.updated_at)}</DetailRow>
            </dl>
          </CardBody>
        </Card>

        <div className="flex flex-col gap-5">
          <Card>
            <CardHeader
              title="Investments"
              actions={
                <>
                  <Button variant="ghost" size="sm" onClick={openAddInvestments}>
                    Add investments
                  </Button>
                  <Link
                    to="/investments"
                    className="text-xs font-medium text-indigo-600 hover:text-indigo-500 dark:text-indigo-400 dark:hover:text-indigo-300"
                  >
                    View all
                  </Link>
                </>
              }
            />
            <CardBody>
              {linkedInvestments.length > 0 ? (
                <ul className="flex flex-col gap-2">
                  {linkedInvestments.map((investment) => (
                    <li key={investment.id}>
                      <Link
                        to={`/investments/${investment.id}`}
                        className="text-sm font-medium text-indigo-600 hover:text-indigo-500 dark:text-indigo-400 dark:hover:text-indigo-300"
                      >
                        {investment.title}
                      </Link>
                      <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                        {[investment.city, investment.typology].filter(Boolean).join(' · ') ||
                          'No location'}
                      </p>
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="text-sm text-slate-500 dark:text-slate-400">
                  No investments linked yet. Use “Add investments” to link existing ones.
                </p>
              )}
            </CardBody>
          </Card>

          <Card>
            <CardHeader title="Notes" />
            <CardBody>
              {agent.notes ? (
                <Markdown>{agent.notes}</Markdown>
              ) : (
                <p className="text-sm text-slate-500 dark:text-slate-400">No notes yet.</p>
              )}
            </CardBody>
          </Card>
        </div>
      </div>

      <Modal
        open={isFormOpen}
        onClose={() => setFormOpen(false)}
        title="Edit estate agent"
        description={agent.name}
      >
        <EstateAgentForm
          agent={agent}
          submitting={updateAgent.isPending}
          submitLabel="Save changes"
          onSubmit={handleSubmit}
          onCancel={() => setFormOpen(false)}
        />
      </Modal>

      <ConfirmDialog
        open={isConfirmOpen}
        title="Delete estate agent"
        message={
          <>
            Are you sure you want to delete <strong>{agent.name}</strong>? Investments linked to
            them will keep their details but lose the estate agent association.
          </>
        }
        loading={deleteAgent.isPending}
        onConfirm={() => void handleDelete()}
        onCancel={() => setConfirmOpen(false)}
      />

      <AddInvestmentsDialog
        open={isAddOpen}
        agentName={agent.name}
        investments={availableInvestments}
        selectedIds={selectedInvestmentIds}
        submitting={assignEstateAgent.isPending}
        error={addError}
        onToggle={toggleInvestment}
        onSubmit={() => void handleLinkInvestments()}
        onClose={closeAddInvestments}
      />
    </>
  )
}
