/**
 * Public-form client adapters.
 *
 * Resend is used only by the server-side Cloudflare Pages Functions in
 * `functions/`; this module never reads or exposes a provider credential.
 * Every submit goes through `submitPublicForm`, which POSTs JSON to the
 * matching `/api/...` endpoint with the form fields, an empty honeypot and the
 * Turnstile token, and returns a plain `{ success, error }` result.
 */

import React from 'react'

import { TURNSTILE_SITE_KEY } from './config'
import type { APIResponse } from './types'
import type {
  BugReportFormValues,
  ContactFormValues,
  GDPRRequestFormValues,
} from './validation'

export async function submitPublicForm<T extends Record<string, unknown>>(
  endpoint: string,
  data: T,
  turnstileToken: string,
): Promise<APIResponse<{ reference?: string }>> {
  try {
    const response = await fetch(endpoint, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ ...data, turnstileToken }),
    })
    const result = (await response.json().catch(() => ({}))) as {
      ok?: boolean
      reference?: string
      error?: string
    }
    if (!response.ok || result.ok !== true) {
      return { success: false, error: result.error || 'The form could not be submitted.' }
    }
    return { success: true, data: { reference: result.reference } }
  } catch {
    return { success: false, error: 'The form could not be submitted. Please try again later.' }
  }
}

/** Contact form → POST /api/contact */
export const sendContactEmail = (
  data: ContactFormValues,
  turnstileToken = '',
): Promise<APIResponse<{ reference?: string }>> => submitPublicForm('/api/contact', data, turnstileToken)

/** Bug report form → POST /api/report-bug */
export const sendBugReport = (
  data: BugReportFormValues,
  turnstileToken = '',
): Promise<APIResponse<{ reference?: string }>> => submitPublicForm('/api/report-bug', data, turnstileToken)

/** Data-rights form → POST /api/gdpr-request */
export const sendGDPRRequest = (
  data: GDPRRequestFormValues,
  turnstileToken = '',
): Promise<APIResponse<{ reference?: string }>> => submitPublicForm('/api/gdpr-request', data, turnstileToken)

// Facility submissions and newsletter subscriptions stay switched off on the
// website: facility submissions belong to the authenticated mobile-app flow,
// and newsletter consent/moderation decisions have not been approved.

// 'waiting': the widget is on screen but the visitor hasn't passed it yet
// (or the token expired). 'ready': a token is held.
export type TurnstileStatus = 'loading' | 'waiting' | 'ready' | 'unconfigured' | 'error'

interface TurnstileApi {
  render: (
    container: HTMLElement,
    options: {
      sitekey: string
      callback: (token: string) => void
      'expired-callback': () => void
      'error-callback': () => void
    },
  ) => string
  remove: (widgetId: string) => void
  reset?: (widgetId: string) => void
}

declare global {
  interface Window {
    turnstile?: TurnstileApi
  }
}

const TURNSTILE_SCRIPT_URL = 'https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit'

/**
 * Renders a Cloudflare Turnstile widget into `containerRef`, loading the
 * Turnstile script only while the hook is mounted (i.e. only on the pages that
 * show a form). Without a site key the widget is never requested and the
 * caller gets `status: 'unconfigured'` so the page can fall back to email.
 */
export function useTurnstile(): {
  containerRef: React.RefObject<HTMLDivElement>
  token: string
  status: TurnstileStatus
  reset: () => void
} {
  const containerRef = React.useRef<HTMLDivElement>(null)
  const widgetRef = React.useRef<string>()
  const [token, setToken] = React.useState('')
  const [status, setStatus] = React.useState<TurnstileStatus>(
    TURNSTILE_SITE_KEY ? 'loading' : 'unconfigured',
  )

  React.useEffect(() => {
    if (!TURNSTILE_SITE_KEY || !containerRef.current) return

    const renderWidget = () => {
      if (!containerRef.current || !window.turnstile || widgetRef.current) return
      widgetRef.current = window.turnstile.render(containerRef.current, {
        sitekey: TURNSTILE_SITE_KEY,
        callback: (nextToken) => {
          setToken(nextToken)
          setStatus('ready')
        },
        'expired-callback': () => {
          setToken('')
          setStatus('waiting')
        },
        'error-callback': () => {
          setToken('')
          setStatus('error')
        },
      })
      // The callback can fire before render() returns (an instant pass), so
      // only move on from 'loading'; never undo 'ready' or 'error'.
      setStatus((current) => (current === 'loading' ? 'waiting' : current))
    }

    if (window.turnstile) {
      renderWidget()
      return
    }

    const existingScript = document.querySelector<HTMLScriptElement>('script[data-relief-turnstile]')
    const script = existingScript || document.createElement('script')
    if (!existingScript) {
      script.src = TURNSTILE_SCRIPT_URL
      script.async = true
      script.defer = true
      script.dataset.reliefTurnstile = 'true'
      document.head.appendChild(script)
    }
    script.addEventListener('load', renderWidget)
    return () => script.removeEventListener('load', renderWidget)
  }, [])

  React.useEffect(() => () => {
    if (widgetRef.current && window.turnstile) window.turnstile.remove(widgetRef.current)
  }, [])

  // A Turnstile token is single-use: after a successful submit the widget is
  // reset so the visitor can send again without reloading the page.
  const reset = React.useCallback(() => {
    setToken('')
    if (widgetRef.current && window.turnstile?.reset) {
      window.turnstile.reset(widgetRef.current)
      setStatus('waiting')
    }
  }, [])

  return { containerRef, token, status, reset }
}
