import { useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'

import { ArrowLeftIcon } from '@/components/icons'
import { PageHeader } from '@/components/layout/PageHeader'
import { Alert } from '@/components/ui/Alert'
import { Button } from '@/components/ui/Button'
import { Card, CardBody, CardHeader } from '@/components/ui/Card'
import { Markdown } from '@/components/ui/Markdown'
import { ConfirmDialog, Modal } from '@/components/ui/Modal'
import { ErrorState } from '@/components/ui/ErrorState'
import { LoadingState } from '@/components/ui/Spinner'
import { InvestmentForm } from '@/features/investments/components/InvestmentForm'
import { InvestmentStatusBadge } from '@/features/investments/components/InvestmentStatusBadge'
import {
  useDeleteInvestment,
  useInvestment,
  useUpdateInvestment,
} from '@/features/investments/hooks/useInvestments'
import { formatArea, formatCurrencyPrecise, formatDate, toErrorMessage } from '@/lib/utils'
import { DetailRow } from '@/pages/InvestmentDetailPage/DetailRow'
import type { InvestmentInput } from '@/types/models'

export function InvestmentDetailPage() {
  const { id } = useParams<{ id: string }>()
  const navigate = useNavigate()

  const { data: investment, isLoading, isError, error, refetch } = useInvestment(id)
  const updateInvestment = useUpdateInvestment()
  const deleteInvestment = useDeleteInvestment()

  const [isFormOpen, setFormOpen] = useState(false)
  const [isConfirmOpen, setConfirmOpen] = useState(false)
  const [actionError, setActionError] = useState<string | null>(null)

  if (isLoading) return <LoadingState label="Loading investment…" />

  if (isError || !investment) {
    return (
      <ErrorState
        title="Investment not found"
        description={error ? toErrorMessage(error) : 'This investment may have been deleted.'}
        onRetry={() => void refetch()}
      />
    )
  }

  const handleSubmit = async (input: InvestmentInput) => {
    setActionError(null)
    await updateInvestment.mutateAsync({ id: investment.id, input })
    setFormOpen(false)
  }

  const handleDelete = async () => {
    setActionError(null)
    try {
      await deleteInvestment.mutateAsync(investment.id)
      void navigate('/investments', { replace: true })
    } catch (deleteError) {
      setActionError(toErrorMessage(deleteError))
      setConfirmOpen(false)
    }
  }

  return (
    <>
      <Link
        to="/investments"
        className="mb-4 inline-flex items-center gap-1 text-sm text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-slate-200"
      >
        <ArrowLeftIcon className="size-4" />
        All investments
      </Link>

      <PageHeader
        title={investment.title}
        description={
          [investment.address, investment.city, investment.country].filter(Boolean).join(', ') ||
          'No location recorded'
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
          <CardHeader title="Deal details" actions={<InvestmentStatusBadge status={investment.status} />} />
          <CardBody>
            <dl className="grid gap-x-8 sm:grid-cols-2">
              <DetailRow label="Typology">{investment.typology}</DetailRow>
              <DetailRow label="Area">{formatArea(investment.area_sqm)}</DetailRow>
              <DetailRow label="Asking price">
                {formatCurrencyPrecise(investment.asking_price)}
              </DetailRow>
              <DetailRow label="Purchase price">
                {formatCurrencyPrecise(investment.purchase_price)}
              </DetailRow>
              <DetailRow label="Expected earnings">
                <span className="font-medium text-emerald-700 dark:text-emerald-400">
                  {formatCurrencyPrecise(investment.expected_earnings)}
                </span>
              </DetailRow>
              <DetailRow label="Listing">
                {investment.source_url ? (
                  <a
                    href={investment.source_url}
                    target="_blank"
                    rel="noreferrer"
                    className="text-indigo-600 hover:text-indigo-500 dark:text-indigo-400 dark:hover:text-indigo-300"
                  >
                    Open listing
                  </a>
                ) : (
                  '—'
                )}
              </DetailRow>
              <DetailRow label="Added">{formatDate(investment.created_at)}</DetailRow>
              <DetailRow label="Last updated">{formatDate(investment.updated_at)}</DetailRow>
            </dl>
          </CardBody>
        </Card>

        <div className="flex flex-col gap-5">
          <Card>
            <CardHeader
              title="Lawyer"
              actions={
                <Link
                  to="/lawyers"
                  className="text-xs font-medium text-indigo-600 hover:text-indigo-500 dark:text-indigo-400 dark:hover:text-indigo-300"
                >
                  Manage
                </Link>
              }
            />
            <CardBody>
              {investment.lawyer ? (
                <div className="flex flex-col gap-1">
                  <p className="text-sm font-medium text-slate-900 dark:text-slate-100">
                    {investment.lawyer.name}
                  </p>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    Linked to this investment
                  </p>
                </div>
              ) : (
                <p className="text-sm text-slate-500 dark:text-slate-400">
                  No lawyer assigned. Edit the investment to link one.
                </p>
              )}
            </CardBody>
          </Card>

          <Card>
            <CardHeader
              title="Estate agent"
              actions={
                <Link
                  to="/estate-agents"
                  className="text-xs font-medium text-indigo-600 hover:text-indigo-500 dark:text-indigo-400 dark:hover:text-indigo-300"
                >
                  Manage
                </Link>
              }
            />
            <CardBody>
              {investment.estate_agent ? (
                <div className="flex flex-col gap-1">
                  <Link
                    to={`/estate-agent/${investment.estate_agent.id}`}
                    className="text-sm font-medium text-indigo-600 hover:text-indigo-500 dark:text-indigo-400 dark:hover:text-indigo-300"
                  >
                    {investment.estate_agent.name}
                  </Link>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    Linked to this investment
                  </p>
                </div>
              ) : (
                <p className="text-sm text-slate-500 dark:text-slate-400">
                  No estate agent assigned. Edit the investment to link one.
                </p>
              )}
            </CardBody>
          </Card>

          <Card>
            <CardHeader title="Notes" />
            <CardBody>
              {investment.notes ? (
                <Markdown>{investment.notes}</Markdown>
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
        size="lg"
        title="Edit investment"
        description={investment.title}
      >
        <InvestmentForm
          investment={investment}
          submitting={updateInvestment.isPending}
          submitLabel="Save changes"
          onSubmit={handleSubmit}
          onCancel={() => setFormOpen(false)}
        />
      </Modal>

      <ConfirmDialog
        open={isConfirmOpen}
        title="Delete investment"
        message={
          <>
            Are you sure you want to delete <strong>{investment.title}</strong>? This cannot be
            undone.
          </>
        }
        loading={deleteInvestment.isPending}
        onConfirm={() => void handleDelete()}
        onCancel={() => setConfirmOpen(false)}
      />
    </>
  )
}
