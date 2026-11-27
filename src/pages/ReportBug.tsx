import React from 'react'
import { zodResolver } from '@hookform/resolvers/zod'
import { useForm } from 'react-hook-form'
import { useTranslation } from 'react-i18next'
import Hero from '@/components/Hero'
import { BRAND, FEATURES } from '@/lib/config'
import { sendBugReport, useTurnstile } from '@/lib/resend'
import { bugReportFormSchema, type BugReportFormValues } from '@/lib/validation'

const labelClass = 'block text-sm font-medium text-text-primary mb-2'
const inputClass =
  'w-full px-4 py-2 border border-gray-300 rounded-button focus:outline-none focus:ring-2 focus:ring-primary-light'

/**
 * Working bug-report form. Rendered only when FEATURES.bugReportEnabled is on,
 * which is driven by VITE_FORMS_ENABLED. Submissions go to the /api/report-bug
 * Pages Function. Screenshots are not accepted: the function only handles JSON,
 * so the upload field stays with the disabled preview below.
 */
const BugReportForm: React.FC = () => {
  const { t } = useTranslation()
  const { containerRef, token: turnstileToken, status: turnstileStatus, reset: resetTurnstile } = useTurnstile()
  const [notice, setNotice] = React.useState<{ type: 'success' | 'error'; message: string } | null>(null)
  const { register, handleSubmit, reset, formState: { errors, isSubmitting } } = useForm<BugReportFormValues>({
    resolver: zodResolver(bugReportFormSchema),
    defaultValues: { consent: false, honeypot: '' },
  })

  const onSubmit = async (values: BugReportFormValues) => {
    if (!turnstileToken) {
      setNotice({ type: 'error', message: t('forms.spam_required') })
      return
    }
    setNotice(null)
    const result = await sendBugReport(values, turnstileToken)
    if (!result.success) {
      setNotice({ type: 'error', message: result.error || t('contact.error') })
      return
    }
    reset({ consent: false, honeypot: '' })
    resetTurnstile()
    setNotice({ type: 'success', message: t('forms.report_sent') })
  }

  return (
    <div className="card p-6 md:p-8">
      {notice && (
        <div
          role={notice.type === 'error' ? 'alert' : 'status'}
          className={`mb-6 rounded-button p-4 ${notice.type === 'error' ? 'bg-error/10 text-error' : 'bg-success/10 text-text-primary'}`}
        >
          {notice.message}
        </div>
      )}

      <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-6">
        {/* Honeypot: off-screen, bots fill it and the function discards them. */}
        <div className="sr-only" aria-hidden="true">
          <label htmlFor="bug-honeypot">{t('forms.honeypot')}</label>
          <input id="bug-honeypot" tabIndex={-1} autoComplete="off" {...register('honeypot')} />
        </div>

        {/* Platform */}
        <div>
          <label htmlFor="bug-platform" className={labelClass}>{t('forms.platform')} *</label>
          <select id="bug-platform" className={inputClass} {...register('platform')} aria-invalid={Boolean(errors.platform)}>
            <option value="">Select platform</option>
            <option value="ios">iOS</option>
            <option value="android">Android</option>
            <option value="website">Website</option>
          </select>
          {errors.platform && <p className="mt-2 text-sm text-error">{errors.platform.message}</p>}
        </div>

        {/* Contact info */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label htmlFor="bug-name" className={labelClass}>{t('contact.name')} {t('forms.optional')}</label>
            <input id="bug-name" autoComplete="name" className={inputClass} {...register('name')} />
            {errors.name && <p className="mt-2 text-sm text-error">{errors.name.message}</p>}
          </div>
          <div>
            <label htmlFor="bug-email" className={labelClass}>{t('contact.email')} {t('forms.optional')}</label>
            <input id="bug-email" type="email" autoComplete="email" className={inputClass} {...register('email')} />
            {errors.email && <p className="mt-2 text-sm text-error">{errors.email.message}</p>}
          </div>
        </div>

        {/* Device info */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label htmlFor="bug-device" className={labelClass}>{t('forms.device_model')} {t('forms.optional')}</label>
            <input id="bug-device" placeholder="e.g., iPhone 14 Pro" className={inputClass} {...register('device_model')} />
            {errors.device_model && <p className="mt-2 text-sm text-error">{errors.device_model.message}</p>}
          </div>
          <div>
            <label htmlFor="bug-version" className={labelClass}>{t('forms.app_version')} {t('forms.optional')}</label>
            <input id="bug-version" placeholder="e.g., 1.0.0" className={inputClass} {...register('app_version')} />
            {errors.app_version && <p className="mt-2 text-sm text-error">{errors.app_version.message}</p>}
          </div>
        </div>

        {/* Bug description */}
        <div>
          <label htmlFor="bug-description" className={labelClass}>{t('forms.description')} *</label>
          <textarea
            id="bug-description"
            rows={4}
            placeholder="Please describe the bug you encountered"
            className={inputClass}
            {...register('description')}
            aria-invalid={Boolean(errors.description)}
          />
          {errors.description && <p className="mt-2 text-sm text-error">{errors.description.message}</p>}
        </div>

        {/* Steps to reproduce */}
        <div>
          <label htmlFor="bug-steps" className={labelClass}>{t('forms.steps_to_reproduce')} *</label>
          <textarea
            id="bug-steps"
            rows={4}
            placeholder={'1. Step one\n2. Step two\n3. Step three'}
            className={inputClass}
            {...register('steps_to_reproduce')}
            aria-invalid={Boolean(errors.steps_to_reproduce)}
          />
          <p className="text-xs text-text-muted mt-2">
            Please be as detailed as possible - this helps us fix bugs faster
          </p>
          {errors.steps_to_reproduce && <p className="mt-2 text-sm text-error">{errors.steps_to_reproduce.message}</p>}
        </div>

        {/* Consent */}
        <div>
          <label className="flex items-start gap-3">
            <input type="checkbox" className="mt-1" {...register('consent')} />
            <span className="text-sm text-text-muted">{t('forms.bug_consent')}</span>
          </label>
          {errors.consent && <p className="mt-2 text-sm text-error">{errors.consent.message}</p>}
        </div>

        <div className="space-y-2" aria-live="polite">
          <div ref={containerRef} />
          {turnstileStatus === 'unconfigured' && <p className="text-sm text-text-muted">{t('forms.spam_unconfigured')}</p>}
          {turnstileStatus === 'loading' && <p className="text-sm text-text-muted">{t('forms.spam_loading')}</p>}
          {turnstileStatus === 'error' && <p className="text-sm text-error">{t('forms.spam_error')}</p>}
        </div>

        <p className="text-xs text-text-muted">
          {t('forms.no_attachments')}
        </p>

        <button type="submit" className="btn-primary w-full" disabled={isSubmitting || !turnstileToken}>
          {isSubmitting ? t('forms.sending') : t('forms.submit_report')}
        </button>
      </form>
    </div>
  )
}

/**
 * Report bug page. With the form flag off this is unchanged from before: the
 * preview form is rendered disabled and says the form is coming soon.
 */
const ReportBug: React.FC = () => {
  const { t } = useTranslation()
  React.useEffect(() => {
    document.title = `${t('forms.report_bug')} | ${BRAND.name}`
  }, [t])

  return (
    <div>
      <Hero
        title={t('forms.report_bug')}
        description="Found a bug? Help us improve Relief by reporting it. Include as much detail as possible."
      />

      <section className="py-16 md:py-24 bg-white">
        <div className="section-container max-w-2xl">
          {FEATURES.bugReportEnabled ? (
            <BugReportForm />
          ) : (
            <div className="card p-6 md:p-8">
              <form className="space-y-6">
                {/* Platform */}
                <div>
                  <label className="block text-sm font-medium text-text-primary mb-2">
                    {t('forms.platform')} *
                  </label>
                  <select className="w-full px-4 py-2 border border-gray-300 rounded-button focus:outline-none focus:ring-2 focus:ring-primary-light" disabled>
                    <option value="">Select platform</option>
                    <option value="ios">iOS</option>
                    <option value="android">Android</option>
                    <option value="website">Website</option>
                  </select>
                </div>

                {/* Contact Info */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-text-primary mb-2">
                      {t('contact.name')} {t('forms.optional')}
                    </label>
                    <input
                      type="text"
                      className="w-full px-4 py-2 border border-gray-300 rounded-button focus:outline-none focus:ring-2 focus:ring-primary-light"
                      disabled
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-text-primary mb-2">
                      {t('contact.email')} {t('forms.optional')}
                    </label>
                    <input
                      type="email"
                      className="w-full px-4 py-2 border border-gray-300 rounded-button focus:outline-none focus:ring-2 focus:ring-primary-light"
                      disabled
                    />
                  </div>
                </div>

                {/* Device Info */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-text-primary mb-2">
                      {t('forms.device_model')} {t('forms.optional')}
                    </label>
                    <input
                      type="text"
                      placeholder="e.g., iPhone 14 Pro"
                      className="w-full px-4 py-2 border border-gray-300 rounded-button focus:outline-none focus:ring-2 focus:ring-primary-light"
                      disabled
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-text-primary mb-2">
                      {t('forms.app_version')} {t('forms.optional')}
                    </label>
                    <input
                      type="text"
                      placeholder="e.g., 1.0.0"
                      className="w-full px-4 py-2 border border-gray-300 rounded-button focus:outline-none focus:ring-2 focus:ring-primary-light"
                      disabled
                    />
                  </div>
                </div>

                {/* Bug Description */}
                <div>
                  <label className="block text-sm font-medium text-text-primary mb-2">
                    {t('forms.description')} *
                  </label>
                  <textarea
                    rows={4}
                    placeholder="Please describe the bug you encountered"
                    className="w-full px-4 py-2 border border-gray-300 rounded-button focus:outline-none focus:ring-2 focus:ring-primary-light"
                    disabled
                  ></textarea>
                </div>

                {/* Steps to Reproduce */}
                <div>
                  <label className="block text-sm font-medium text-text-primary mb-2">
                    {t('forms.steps_to_reproduce')} *
                  </label>
                  <textarea
                    rows={4}
                    placeholder="1. Step one&#10;2. Step two&#10;3. Step three"
                    className="w-full px-4 py-2 border border-gray-300 rounded-button focus:outline-none focus:ring-2 focus:ring-primary-light"
                    disabled
                  ></textarea>
                  <p className="text-xs text-text-muted mt-2">
                    Please be as detailed as possible - this helps us fix bugs faster
                  </p>
                </div>

                {/* Screenshot Upload */}
                <div>
                  <label className="block text-sm font-medium text-text-primary mb-2">
                    {t('forms.screenshot')} {t('forms.optional')}
                  </label>
                  <div className="border-2 border-dashed border-gray-300 rounded-button p-6 text-center">
                    <p className="text-text-muted">Drop a screenshot here or click to upload</p>
                    <p className="text-xs text-text-muted mt-1">PNG, JPG up to 5MB</p>
                  </div>
                </div>

                {/* Consent */}
                <div>
                  <label className="flex items-start gap-3">
                    <input type="checkbox" className="mt-1" disabled />
                    <span className="text-sm text-text-muted">
                      I consent to this bug report being used to improve Relief
                    </span>
                  </label>
                </div>

                <button
                  type="submit"
                  className="btn-primary w-full"
                  disabled
                >
                  {t('buttons.submit')}
                </button>
                <p className="text-xs text-text-muted text-center">
                  Form coming soon - security review in progress
                </p>
              </form>
            </div>
          )}
        </div>
      </section>
    </div>
  )
}

export default ReportBug
