const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
const PHONE_PATTERN = /^[+()\d][\d\s().-]{5,}$/

/**
 * Estate agent contacts are free-form, so only turn values that clearly look
 * like an email or phone number into `mailto:`/`tel:` links.
 */
export function getContactHref(contact: string | null | undefined): string | null {
  if (!contact) return null
  const value = contact.trim()
  if (EMAIL_PATTERN.test(value)) return `mailto:${value}`
  if (PHONE_PATTERN.test(value)) return `tel:${value.replace(/[^\d+]/g, '')}`
  return null
}
