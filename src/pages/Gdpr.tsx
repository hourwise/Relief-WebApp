import React from 'react'
import { Link } from 'react-router-dom'
import { zodResolver } from '@hookform/resolvers/zod'
import { useForm } from 'react-hook-form'
import { useTranslation } from 'react-i18next'
import Hero from '@/components/Hero'
import { CheckCircle } from 'lucide-react'
import { FEATURES, ROUTES } from '@/lib/config'
import { sendGDPRRequest, useTurnstile } from '@/lib/resend'
import { gdprRequestFormSchema, type GDPRRequestFormValues } from '@/lib/validation'

const labelClass = 'block text-sm font-medium text-text-primary mb-2'
const inputClass =
  'w-full px-4 py-2 border border-gray-300 rounded-button focus:outline-none focus:ring-2 focus:ring-primary-light'

/**
 * Data-rights request form. Rendered only when FEATURES.gdprRequestEnabled is
 * on, which is driven by VITE_FORMS_ENABLED. Submissions go to the
 * /api/gdpr-request Pages Function, which returns a non-sensitive reference.
 * The legal wording on this page is unchanged either way.
 */
const GdprRequestForm: React.FC = () => {
  const { t } = useTranslation()
  const { containerRef, token: turnstileToken, status: turnstileStatus, reset: resetTurnstile } = useTurnstile()
  const [reference, setReference] = React.useState<string | null>(null)
  const [notice, setNotice] = React.useState<{ type: 'success' | 'error'; message: string } | null>(null)
  const { register, handleSubmit, reset, formState: { errors, isSubmitting } } = useForm<GDPRRequestFormValues>({
    resolver: zodResolver(gdprRequestFormSchema),
    defaultValues: { request_type: 'access', consent: false, honeypot: '' },
  })

  const onSubmit = async (values: GDPRRequestFormValues) => {
    if (!turnstileToken) {
      setNotice({ type: 'error', message: t('forms.spam_required') })
      return
    }
    setNotice(null)
    setReference(null)
    const result = await sendGDPRRequest(values, turnstileToken)
    if (!result.success) {
      setNotice({ type: 'error', message: result.error || t('contact.error') })
      return
    }
    reset({ request_type: 'access', consent: false, honeypot: '' })
    resetTurnstile()
    setReference(result.data?.reference || null)
    setNotice({ type: 'success', message: t('gdpr.request_sent') })
  }

  return (
    <div className="card p-6 md:p-8 mb-10">
      <h2 className="text-2xl font-bold text-text-primary mb-2">{t('gdpr.make_request')}</h2>
      <p className="text-text-muted mb-6">{t('gdpr.request_form_note')}</p>

      {notice && (
        <div
          role={notice.type === 'error' ? 'alert' : 'status'}
          className={`mb-6 rounded-button p-4 ${notice.type === 'error' ? 'bg-error/10 text-error' : 'bg-success/10 text-text-primary'}`}
        >
          {notice.message}
          {notice.type === 'success' && reference && (
            <p className="mt-2 font-semibold">{t('gdpr.your_reference')}: {reference}</p>
          )}
        </div>
      )}

      <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-6">
        {/* Honeypot: off-screen, bots fill it and the function discards them. */}
        <div className="sr-only" aria-hidden="true">
          <label htmlFor="gdpr-honeypot">{t('forms.honeypot')}</label>
          <input id="gdpr-honeypot" tabIndex={-1} autoComplete="off" {...register('honeypot')} />
        </div>

        <div>
          <label htmlFor="gdpr-name" className={labelClass}>{t('contact.name')} *</label>
          <input id="gdpr-name" autoComplete="name" className={inputClass} {...register('name')} aria-invalid={Boolean(errors.name)} />
          {errors.name && <p className="mt-2 text-sm text-error">{errors.name.message}</p>}
        </div>

        <div>
          <label htmlFor="gdpr-email" className={labelClass}>{t('contact.email')} *</label>
          <input id="gdpr-email" type="email" autoComplete="email" className={inputClass} {...register('email')} aria-invalid={Boolean(errors.email)} />
          {errors.email && <p className="mt-2 text-sm text-error">{errors.email.message}</p>}
        </div>

        <div>
          <label htmlFor="gdpr-type" className={labelClass}>{t('gdpr.request_type')} *</label>
          <select id="gdpr-type" className={inputClass} {...register('request_type')} aria-invalid={Boolean(errors.request_type)}>
            <option value="access">{t('gdpr.request_data_access')}</option>
            <option value="deletion">{t('gdpr.request_data_deletion')}</option>
            <option value="correction">{t('gdpr.request_data_correction')}</option>
            <option value="withdraw-consent">{t('gdpr.request_withdraw_consent')}</option>
          </select>
          {errors.request_type && <p className="mt-2 text-sm text-error">{errors.request_type.message}</p>}
        </div>

        <div>
          <label htmlFor="gdpr-description" className={labelClass}>{t('forms.description')} {t('forms.optional')}</label>
          <textarea id="gdpr-description" rows={4} className={inputClass} {...register('description')} />
          {errors.description && <p className="mt-2 text-sm text-error">{errors.description.message}</p>}
        </div>

        <div>
          <label className="flex items-start gap-3">
            <input type="checkbox" className="mt-1" {...register('consent')} />
            <span className="text-sm text-text-muted">{t('gdpr.request_consent')}</span>
          </label>
          {errors.consent && <p className="mt-2 text-sm text-error">{errors.consent.message}</p>}
        </div>

        <div className="space-y-2" aria-live="polite">
          <div ref={containerRef} />
          {turnstileStatus === 'unconfigured' && <p className="text-sm text-text-muted">{t('forms.spam_unconfigured')}</p>}
          {turnstileStatus === 'loading' && <p className="text-sm text-text-muted">{t('forms.spam_loading')}</p>}
          {turnstileStatus === 'waiting' && <p className="text-sm text-text-muted">{t('forms.spam_waiting')}</p>}
          {turnstileStatus === 'error' && <p className="text-sm text-error">{t('forms.spam_error')}</p>}
        </div>

        <button type="submit" className="btn-primary w-full" disabled={isSubmitting || !turnstileToken}>
          {isSubmitting ? t('forms.sending') : t('gdpr.make_request')}
        </button>
      </form>
    </div>
  )
}

const Gdpr: React.FC = () => {
  const { t } = useTranslation()

  const rights = [
    { title: 'Access', description: 'Ask whether Relief processes your personal information and request a copy of it.' },
    { title: 'Correction', description: 'Ask Relief to correct information that is inaccurate or incomplete.' },
    { title: 'Erasure', description: 'Ask Relief to delete information where the law provides that right.' },
    { title: 'Restriction', description: 'Ask Relief to limit processing in circumstances provided by data-protection law.' },
    { title: 'Objection', description: 'Object to certain processing where the law allows.' },
    { title: 'Data portability', description: 'In some circumstances, receive information you provided in a usable format.' },
    { title: 'Withdraw consent', description: 'Where processing relies on consent, withdraw it for the future.' },
  ]

  return (
    <div>
      <Hero title={t('gdpr.heading')} description={t('gdpr.page_description')} />

      <section className="py-16 md:py-24 bg-white">
        <div className="section-container max-w-3xl">
          {FEATURES.legalReviewPending && (
            <div className="mb-8 p-4 md:p-6 bg-warning/10 border-l-4 border-warning rounded">
              <p className="font-semibold text-text-primary">LEGAL REVIEW REQUIRED</p>
              <p className="text-sm text-text-muted mt-2">This page explains the current self-service and email routes. Final legal review of operator, provider, and retention wording remains outstanding.</p>
            </div>
          )}

          <p className="text-sm text-text-muted mb-8">Last updated: 27 November 2026</p>

          <section className="mb-16">
            <h2 className="text-2xl md:text-3xl font-bold text-text-primary mb-8">Your data rights</h2>
            <div className="space-y-6">
              {rights.map((right) => (
                <div key={right.title} className="flex gap-4">
                  <CheckCircle className="w-6 h-6 text-success flex-shrink-0 mt-1" aria-hidden="true" />
                  <div>
                    <h3 className="font-semibold text-text-primary mb-2">Right to {right.title}</h3>
                    <p className="text-text-muted">{right.description}</p>
                  </div>
                </div>
              ))}
            </div>
            <p className="text-text-muted mt-6">These rights are not absolute and may not apply in every circumstance.</p>
            <p className="text-text-muted mt-3">Relief sends no marketing communications, so there is nothing to unsubscribe from; any email tied to your account is transactional — sign-in help and replies to your requests. For how long Relief keeps account-linked records, see the <Link to={ROUTES.privacy} className="text-primary-dark hover:underline">Privacy Policy</Link>.</p>
          </section>

          <section className="rounded-card bg-primary-dark/5 p-6 md:p-8 mb-10">
            <h2 className="text-2xl font-bold text-text-primary mb-4">Access and export in the app</h2>
            <p className="text-text-muted mb-4">An authenticated user can open <strong>Profile → Privacy &amp; Data → Download my data</strong>. Relief creates a versioned, machine-readable JSON export in memory that can be saved or shared through normal device facilities.</p>
            <p className="text-text-muted">The export covers relevant account-linked Relief data. It excludes passwords, tokens, and authentication secrets; it does not dump unrelated canonical, import, or provenance datasets; and protected internal details, including some moderation-summary information, may be omitted. Requesting an export does not change or delete the account.</p>
          </section>

          <section className="rounded-card bg-primary-dark/5 p-6 md:p-8 mb-10">
            <h2 className="text-2xl font-bold text-text-primary mb-4">Deletion in the app</h2>
            <p className="text-text-muted mb-4">If you can sign in, open <strong>Profile → Delete account</strong>, complete the explicit confirmation, and satisfy the recent-authentication requirement. The app reports success only after the server confirms account cleanup and sign-in account removal.</p>
            <p className="text-text-muted">Normally, governed account-linked application data is removed. Public or canonical facility and provenance information may remain where appropriate with personal attribution removed or anonymised. Accounts associated with subscription or payment-history records currently fail closed while retention and anonymisation treatment remains unresolved; deletion is not reported as successful in that situation.</p>
            <p className="text-text-muted mt-4"><Link to={ROUTES.deleteAccount} className="text-primary-dark font-semibold hover:underline">Read the public account-deletion information</Link>.</p>
          </section>

          {FEATURES.gdprRequestEnabled && <GdprRequestForm />}

          <section className="bg-primary-dark/5 p-6 md:p-8 rounded-card mb-10">
            <h2 className="text-2xl font-bold text-text-primary mb-4">How to contact Relief</h2>
            <p className="text-text-muted mb-4">For a rights request, deletion issue, correction request, or help when you cannot use the app, email <a href="mailto:privacy@findrelief.co.uk" className="text-primary-dark hover:underline">privacy@findrelief.co.uk</a>. Describe what you need and include only the information needed to identify the account or request. Reasonable identity verification may be required to protect personal information.</p>
            {FEATURES.gdprRequestEnabled ? (
              <p className="text-text-muted">You can use the request form above or the email address. Neither route promises a fixed service time or a particular deletion outcome; requests are handled subject to applicable law and the current data contracts.</p>
            ) : (
              <p className="text-text-muted">The public website forms are disabled. This email route does not promise a fixed service time or a particular deletion outcome; requests are handled subject to applicable law and the current data contracts.</p>
            )}
          </section>

          <section className="pt-8 border-t border-gray-200">
            <h2 className="text-2xl font-bold text-text-primary mb-4">Complaints and fees</h2>
            <p className="text-text-muted mb-4">You can complain to the UK Information Commissioner’s Office if you are concerned about how your information is handled. See <a href="https://ico.org.uk/make-a-complaint/" className="text-primary-dark hover:underline">ico.org.uk/make-a-complaint</a>; this does not imply ICO endorsement of Relief.</p>
            <p className="text-text-muted">Requests are normally free. The law allows a reasonable fee or refusal in limited cases, such as a request that is manifestly unfounded or excessive.</p>
          </section>
        </div>
      </section>
    </div>
  )
}

export default Gdpr
