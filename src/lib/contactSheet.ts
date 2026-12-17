/**
 * Sends the Contact Us form to the Cevious backend (POST /api/v1/tallyhosting/contact), which adds
 * a row to the "Tallyhosting" tab of the leads Google Sheet. No Google secret lives in this site.
 */

export type ContactSheetPayload = {
  name: string
  email: string
  phone: string
  subject: string
  message: string
  /** Honeypot — must stay empty */
  company_website?: string
}

const CONTACT_API_URL = (import.meta.env.VITE_CONTACT_API_URL ?? '').trim()

export async function submitContactToSheet(payload: ContactSheetPayload): Promise<void> {
  if (!CONTACT_API_URL) {
    throw new Error('Contact form is not configured yet (VITE_CONTACT_API_URL is missing).')
  }

  let res: Response
  try {
    res = await fetch(CONTACT_API_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    })
  } catch {
    throw new Error('Could not reach the server. Please check your connection and try again.')
  }

  const data = (await res.json().catch(() => null)) as {
    success?: boolean
    message?: string
    errors?: Array<{ message: string }>
  } | null

  if (!res.ok || !data?.success) {
    throw new Error(
      data?.errors?.[0]?.message || data?.message || 'Could not send your message. Please try again.',
    )
  }
}
