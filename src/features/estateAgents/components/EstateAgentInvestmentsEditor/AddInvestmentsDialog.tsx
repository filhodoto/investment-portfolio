import { useMemo, useState } from 'react'

import { Alert } from '@/components/ui/Alert'
import { Button } from '@/components/ui/Button'
import { Modal } from '@/components/ui/Modal'
import { SearchInput } from '@/components/ui/SearchInput'
import type { Investment } from '@/types/models'

export interface AddInvestmentsDialogProps {
  open: boolean
  agentName: string
  investments: Investment[]
  selectedIds: string[]
  submitting: boolean
  error?: string | null
  onToggle: (id: string) => void
  onSubmit: () => void
  onClose: () => void
}

/** Picks existing investments to attach to the estate agent being viewed. */
export function AddInvestmentsDialog({
  open,
  agentName,
  investments,
  selectedIds,
  submitting,
  error,
  onToggle,
  onSubmit,
  onClose,
}: AddInvestmentsDialogProps) {
  const [search, setSearch] = useState('')

  const handleClose = () => {
    setSearch('')
    onClose()
  }

  const handleSubmit = () => {
    setSearch('')
    onSubmit()
  }

  const visibleInvestments = useMemo(() => {
    const term = search.trim().toLowerCase()
    if (!term) return investments

    return investments.filter((investment) => {
      const haystack = [investment.title, investment.address, investment.city]
      return haystack.some((value) => value !== null && value.toLowerCase().includes(term))
    })
  }, [investments, search])

  const count = selectedIds.length

  return (
    <Modal
      open={open}
      onClose={handleClose}
      size="lg"
      title="Link investments"
      description={`Choose existing investments to associate with ${agentName}.`}
      footer={
        <>
          <Button type="button" variant="secondary" onClick={handleClose} disabled={submitting}>
            Cancel
          </Button>
          <Button type="button" onClick={handleSubmit} loading={submitting} disabled={count === 0}>
            {count === 0
              ? 'Link investments'
              : `Link ${count} ${count === 1 ? 'investment' : 'investments'}`}
          </Button>
        </>
      }
    >
      {/* This dialog can be rendered inside a form (the edit modal), so stop
          Enter from implicitly submitting that outer form. */}
      <div
        className="flex flex-col gap-3"
        onKeyDown={(event) => {
          if (event.key === 'Enter') event.preventDefault()
        }}
      >
        <SearchInput
          value={search}
          onChange={setSearch}
          placeholder="Search investments…"
          aria-label="Search investments to link"
        />

        {error && <Alert>{error}</Alert>}

        {investments.length === 0 ? (
          <p className="py-6 text-center text-sm text-slate-500 dark:text-slate-400">
            Every investment is already linked to this estate agent.
          </p>
        ) : visibleInvestments.length === 0 ? (
          <p className="py-6 text-center text-sm text-slate-500 dark:text-slate-400">
            No investments match that search.
          </p>
        ) : (
          <ul className="flex max-h-96 flex-col divide-y divide-slate-100 overflow-y-auto rounded-lg ring-1 ring-slate-200 dark:divide-slate-800 dark:ring-slate-800">
            {visibleInvestments.map((investment) => {
              const selected = selectedIds.includes(investment.id)
              return (
                <li key={investment.id}>
                  <label className="flex cursor-pointer items-start gap-3 px-3 py-2.5 transition-colors hover:bg-slate-50 dark:hover:bg-slate-800/60">
                    <input
                      type="checkbox"
                      checked={selected}
                      onChange={() => onToggle(investment.id)}
                      className="mt-0.5 size-4 accent-indigo-600"
                    />
                    <span className="min-w-0">
                      <span className="block truncate text-sm font-medium text-slate-900 dark:text-slate-100">
                        {investment.title}
                      </span>
                      <span className="mt-0.5 block truncate text-xs text-slate-500 dark:text-slate-400">
                        {[investment.city, investment.typology].filter(Boolean).join(' · ') ||
                          'No location'}
                      </span>
                      {investment.estate_agent && (
                        <span className="mt-0.5 block text-xs text-amber-700 dark:text-amber-400">
                          Currently linked to {investment.estate_agent.name}
                        </span>
                      )}
                    </span>
                  </label>
                </li>
              )
            })}
          </ul>
        )}
      </div>
    </Modal>
  )
}
