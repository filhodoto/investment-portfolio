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
import { LawyerForm } from '@/features/lawyers/components/LawyerForm'
import {
  useDeleteLawyer,
  useLawyer,
  useUpdateLawyer,
} from '@/features/lawyers/hooks/useLawyers'
import { useInvestments } from '@/features/investments/hooks/useInvestments'
import { formatDate, toErrorMessage } from '@/lib/utils'
import { DetailRow } from '@/pages/InvestmentDetailPage/DetailRow'
import { EMPTY_FILTERS, type LawyerInput } from '@/types/models'

export function LawyerDetailPage() {
  const { id } = useParams<{ id: string }>()
  const navigate = useNavigate()

  const { data: lawyer, isLoading, isError, error, refetch } = useLawyer(id)
  const { data: investments = [] } = useInvestments(EMPTY_FILTERS)
  const updateLawyer = useUpdateLawyer()
  const deleteLawyer = useDeleteLawyer()

  const [isFormOpen, setFormOpen] = useState(false)
  const [isConfirmOpen, setConfirmOpen] = useState(false)
  const [actionError, setActionError] = useState<string | null>(null)

  const linkedInvestments = useMemo(
    () => investments.filter((investment) => investment.lawyer_id === id),
    [investments, id],
  )

  if (isLoading) return <LoadingState label="Loading lawyer…" />

  if (isError || !lawyer) {
    return (
      <ErrorState
        title="Lawyer not found"
        description={error ? toErrorMessage(error) : 'This lawyer may have been deleted.'}
        onRetry={() => void refetch()}
      />
    )
  }

  const handleSubmit = async (input: LawyerInput) => {
    setActionError(null)
    await updateLawyer.mutateAsync({ id: lawyer.id, input })
    setFormOpen(false)
  }

  const handleDelete = async () => {
    setActionError(null)
    try {
      await deleteLawyer.mutateAsync(lawyer.id)
      void navigate('/lawyers', { replace: true })
    } catch (deleteError) {
      setActionError(toErrorMessage(deleteError))
      setConfirmOpen(false)
    }
  }

  return (
    <>
      <Link
        to="/lawyers"
        className="mb-4 inline-flex items-center gap-1 text-sm text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-slate-200"
      >
        <ArrowLeftIcon className="size-4" />
        All lawyers
      </Link>

      <PageHeader
        title={lawyer.name}
        description={
          [lawyer.office, lawyer.country].filter(Boolean).join(', ') || 'No location recorded'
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
          <CardHeader title="Contact details" />
          <CardBody>
            <dl className="grid gap-x-8 sm:grid-cols-2">
              <DetailRow label="Email">
                {lawyer.email ? (
                  <a
                    href={`mailto:${lawyer.email}`}
                    className="text-indigo-600 hover:text-indigo-500 dark:text-indigo-400 dark:hover:text-indigo-300"
                  >
                    {lawyer.email}
                  </a>
                ) : (
                  '—'
                )}
              </DetailRow>
              <DetailRow label="Phone">
                {lawyer.phone ? (
                  <a
                    href={`tel:${lawyer.phone.replace(/[^\d+]/g, '')}`}
                    className="text-indigo-600 hover:text-indigo-500 dark:text-indigo-400 dark:hover:text-indigo-300"
                  >
                    {lawyer.phone}
                  </a>
                ) : (
                  '—'
                )}
              </DetailRow>
              <DetailRow label="Office">{lawyer.office ?? '—'}</DetailRow>
              <DetailRow label="Country">{lawyer.country ?? '—'}</DetailRow>
              <DetailRow label="Added">{formatDate(lawyer.created_at)}</DetailRow>
              <DetailRow label="Last updated">{formatDate(lawyer.updated_at)}</DetailRow>
            </dl>
          </CardBody>
        </Card>

        <div className="flex flex-col gap-5">
          <Card>
            <CardHeader
              title="Investments"
              actions={
                <Link
                  to="/investments"
                  className="text-xs font-medium text-indigo-600 hover:text-indigo-500 dark:text-indigo-400 dark:hover:text-indigo-300"
                >
                  View all
                </Link>
              }
            />
            <CardBody>
              {linkedInvestments.length === 0 ? (
                <p className="text-sm text-slate-500 dark:text-slate-400">
                  No investments linked to this lawyer yet.
                </p>
              ) : (
                <ul className="flex flex-col divide-y divide-slate-100 dark:divide-slate-800">
                  {linkedInvestments.map((investment) => (
                    <li key={investment.id} className="py-2 first:pt-0 last:pb-0">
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
              )}
            </CardBody>
          </Card>

          <Card>
            <CardHeader title="Notes" />
            <CardBody>
              {lawyer.notes ? (
                <Markdown>{lawyer.notes}</Markdown>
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
        title="Edit lawyer"
        description={lawyer.name}
      >
        <LawyerForm
          lawyer={lawyer}
          submitting={updateLawyer.isPending}
          submitLabel="Save changes"
          onSubmit={handleSubmit}
          onCancel={() => setFormOpen(false)}
        />
      </Modal>

      <ConfirmDialog
        open={isConfirmOpen}
        title="Delete lawyer"
        message={
          <>
            Are you sure you want to delete <strong>{lawyer.name}</strong>? Investments linked to
            them will keep their details but lose the lawyer association.
          </>
        }
        loading={deleteLawyer.isPending}
        onConfirm={() => void handleDelete()}
        onCancel={() => setConfirmOpen(false)}
      />
    </>
  )
}
