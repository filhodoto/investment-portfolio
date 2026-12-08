import { useState, type FormEvent } from 'react'

import { Alert } from '@/components/ui/Alert'
import { FormActions } from '@/components/ui/FormActions'
import { Input } from '@/components/ui/Input'
import { MarkdownEditor } from '@/components/ui/Markdown'
import {
  toEstateAgentFormState,
  toEstateAgentInput,
  validateEstateAgentForm,
  type EstateAgentFormErrors,
  type EstateAgentFormState,
} from '@/features/estateAgents/components/EstateAgentForm/form'
import { EstateAgentInvestmentsEditor } from '@/features/estateAgents/components/EstateAgentInvestmentsEditor'
import { toErrorMessage } from '@/lib/utils'
import type { EstateAgent, EstateAgentInput, Investment } from '@/types/models'

export interface EstateAgentFormProps {
  agent?: EstateAgent | null
  submitting?: boolean
  submitLabel?: string
  onSubmit: (input: EstateAgentInput) => Promise<void> | void
  onCancel: () => void
  /** Investments linked to the agent, shown when editing an existing agent. */
  linkedInvestments?: Investment[]
  /** Investments that can still be attached to the agent. */
  availableInvestments?: Investment[]
  onAddInvestments?: (investmentIds: string[]) => Promise<void>
  onRemoveInvestment?: (investmentId: string) => Promise<void>
  investmentsSubmitting?: boolean
}

export function EstateAgentForm({
  agent,
  submitting = false,
  submitLabel = 'Save estate agent',
  onSubmit,
  onCancel,
  linkedInvestments = [],
  availableInvestments = [],
  onAddInvestments,
  onRemoveInvestment,
  investmentsSubmitting = false,
}: EstateAgentFormProps) {
  const [form, setForm] = useState<EstateAgentFormState>(() => toEstateAgentFormState(agent))
  const [errors, setErrors] = useState<EstateAgentFormErrors>({})
  const [submitError, setSubmitError] = useState<string | null>(null)

  const set = <K extends keyof EstateAgentFormState>(key: K, value: EstateAgentFormState[K]) => {
    setForm((previous) => ({ ...previous, [key]: value }))
  }

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault()
    setSubmitError(null)

    const nextErrors = validateEstateAgentForm(form)
    setErrors(nextErrors)
    if (Object.keys(nextErrors).length > 0) return

    try {
      await onSubmit(toEstateAgentInput(form))
    } catch (error) {
      setSubmitError(toErrorMessage(error))
    }
  }

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-4">
      <Input
        label="Name"
        required
        placeholder="e.g. Atlas Imobiliária"
        value={form.name}
        error={errors.name}
        onChange={(event) => set('name', event.target.value)}
      />
      <div className="grid gap-4 sm:grid-cols-2">
        <Input
          label="Contact"
          placeholder="Email, phone or contact person"
          value={form.contact}
          onChange={(event) => set('contact', event.target.value)}
        />
        <Input
          label="Website"
          type="url"
          placeholder="https://…"
          value={form.website}
          error={errors.website}
          onChange={(event) => set('website', event.target.value)}
        />
        <Input
          label="Office"
          placeholder="e.g. Lisboa"
          value={form.office}
          onChange={(event) => set('office', event.target.value)}
        />
        <Input
          label="Country"
          placeholder="e.g. Portugal"
          value={form.country}
          onChange={(event) => set('country', event.target.value)}
        />
      </div>
      <MarkdownEditor
        label="Notes"
        placeholder="Fees, availability, areas covered…"
        value={form.notes}
        onChange={(notes) => set('notes', notes)}
      />

      {agent && onAddInvestments && onRemoveInvestment && (
        <div className="flex flex-col gap-2 border-t border-slate-200 pt-4 dark:border-slate-800">
          <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100">Investments</h3>
          <EstateAgentInvestmentsEditor
            agentName={agent.name}
            linkedInvestments={linkedInvestments}
            availableInvestments={availableInvestments}
            onAdd={onAddInvestments}
            onRemove={onRemoveInvestment}
            disabled={investmentsSubmitting}
          />
        </div>
      )}

      {submitError && <Alert>{submitError}</Alert>}

      <FormActions submitLabel={submitLabel} submitting={submitting} onCancel={onCancel} />
    </form>
  )
}
