import type { EstateAgent, EstateAgentInput } from '@/types/models'

export interface EstateAgentFormState {
  name: string
  contact: string
  country: string
  website: string
  office: string
  notes: string
}

export type EstateAgentFormErrors = Partial<Record<keyof EstateAgentFormState, string>>

export function toEstateAgentFormState(agent?: EstateAgent | null): EstateAgentFormState {
  return {
    name: agent?.name ?? '',
    contact: agent?.contact ?? '',
    country: agent?.country ?? '',
    website: agent?.website ?? '',
    office: agent?.office ?? '',
    notes: agent?.notes ?? '',
  }
}

export function validateEstateAgentForm(form: EstateAgentFormState): EstateAgentFormErrors {
  const errors: EstateAgentFormErrors = {}

  if (!form.name.trim()) errors.name = 'A name is required.'

  if (form.website.trim() !== '') {
    try {
      new URL(form.website.trim())
    } catch {
      errors.website = 'Must be a valid URL (including https://).'
    }
  }

  return errors
}

/** Maps the form state onto the shape the service expects. */
export function toEstateAgentInput(form: EstateAgentFormState): EstateAgentInput {
  return {
    name: form.name.trim(),
    contact: form.contact.trim() || null,
    country: form.country.trim() || null,
    website: form.website.trim() || null,
    office: form.office.trim() || null,
    notes: form.notes.trim() || null,
  }
}
