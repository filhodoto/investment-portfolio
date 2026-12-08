import { useState } from 'react'
import { Link } from 'react-router-dom'

import { Alert } from '@/components/ui/Alert'
import { Button } from '@/components/ui/Button'
import { AddInvestmentsDialog } from '@/features/estateAgents/components/EstateAgentInvestmentsEditor/AddInvestmentsDialog'
import { toErrorMessage } from '@/lib/utils'
import type { Investment } from '@/types/models'

const REMOVE_CLASSES =
  'text-rose-600 hover:bg-rose-50 hover:text-rose-700 dark:text-rose-400 dark:hover:bg-rose-950/50 dark:hover:text-rose-300'

export interface EstateAgentInvestmentsEditorProps {
  agentName: string
  linkedInvestments: Investment[]
  /** Investments not already attached to this agent, offered in the picker. */
  availableInvestments: Investment[]
  onAdd: (investmentIds: string[]) => Promise<void>
  onRemove: (investmentId: string) => Promise<void>
  disabled?: boolean
}

/**
 * Shared investments manager used both on the estate agent detail page and
 * inside the edit modal. Adding and removing take effect immediately — there is
 * no draft state, because the underlying link is a column on the investment.
 */
export function EstateAgentInvestmentsEditor({
  agentName,
  linkedInvestments,
  availableInvestments,
  onAdd,
  onRemove,
  disabled = false,
}: EstateAgentInvestmentsEditorProps) {
  const [isAddOpen, setAddOpen] = useState(false)
  const [selectedIds, setSelectedIds] = useState<string[]>([])
  const [isAdding, setAdding] = useState(false)
  const [removingId, setRemovingId] = useState<string | null>(null)
  const [error, setError] = useState<string | null>(null)

  const openAdd = () => {
    setError(null)
    setSelectedIds([])
    setAddOpen(true)
  }

  const closeAdd = () => {
    setAddOpen(false)
    setSelectedIds([])
  }

  const toggle = (investmentId: string) => {
    setSelectedIds((previous) =>
      previous.includes(investmentId)
        ? previous.filter((id) => id !== investmentId)
        : [...previous, investmentId],
    )
  }

  const handleAdd = async () => {
    if (selectedIds.length === 0) return
    setError(null)
    setAdding(true)
    try {
      await onAdd(selectedIds)
      closeAdd()
    } catch (linkError) {
      setError(toErrorMessage(linkError))
    } finally {
      setAdding(false)
    }
  }

  const handleRemove = async (investmentId: string) => {
    setError(null)
    setRemovingId(investmentId)
    try {
      await onRemove(investmentId)
    } catch (removeError) {
      setError(toErrorMessage(removeError))
    } finally {
      setRemovingId(null)
    }
  }

  return (
    <div className="flex flex-col gap-3">
      <div className="flex items-center justify-between gap-3">
        <p className="text-xs text-slate-500 dark:text-slate-400">
          {linkedInvestments.length === 0
            ? 'No investments linked'
            : `${linkedInvestments.length} linked`}
        </p>
        <Button
          type="button"
          variant="secondary"
          size="sm"
          onClick={openAdd}
          disabled={disabled}
        >
          Add investments
        </Button>
      </div>

      {error && <Alert>{error}</Alert>}

      {linkedInvestments.length === 0 ? (
        <p className="text-sm text-slate-500 dark:text-slate-400">
          No investments linked yet. Use “Add investments” to link existing ones.
        </p>
      ) : (
        <ul className="flex flex-col divide-y divide-slate-100 dark:divide-slate-800">
          {linkedInvestments.map((investment) => (
            <li
              key={investment.id}
              className="flex items-start justify-between gap-3 py-2 first:pt-0 last:pb-0"
            >
              <div className="min-w-0">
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
              </div>
              <Button
                type="button"
                variant="ghost"
                size="sm"
                className={REMOVE_CLASSES}
                onClick={() => void handleRemove(investment.id)}
                loading={removingId === investment.id}
                disabled={disabled}
              >
                Remove
              </Button>
            </li>
          ))}
        </ul>
      )}

      <AddInvestmentsDialog
        open={isAddOpen}
        agentName={agentName}
        investments={availableInvestments}
        selectedIds={selectedIds}
        submitting={isAdding}
        error={error}
        onToggle={toggle}
        onSubmit={() => void handleAdd()}
        onClose={closeAdd}
      />
    </div>
  )
}
