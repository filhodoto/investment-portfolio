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
import { toErrorMessage } from '@/lib/utils'
import type { EstateAgent, EstateAgentInput } from '@/types/models'

export interface EstateAgentFormProps {
  agent?: EstateAgent | null
  submitting?: boolean
  submitLabel?: string
  onSubmit: (input: EstateAgentInput) => Promise<void> | void
  onCancel: () => void
}

export function EstateAgentForm({
  agent,
  submitting = false,
  submitLabel = 'Save estate agent',
  onSubmit,
  onCancel,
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

      {submitError && <Alert>{submitError}</Alert>}

      <FormActions submitLabel={submitLabel} submitting={submitting} onCancel={onCancel} />
    </form>
  )
}
