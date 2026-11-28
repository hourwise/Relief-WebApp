import React from 'react'
import { zodResolver } from '@hookform/resolvers/zod'
import { useForm } from 'react-hook-form'
import { useTranslation } from 'react-i18next'
import Hero from '@/components/Hero'
import { BUSINESS_ADDRESS, FEATURES } from '@/lib/config'
import { sendContactEmail, useTurnstile } from '@/lib/resend'
import { contactFormSchema, type ContactFormValues } from '@/lib/validation'
import { Database, Mail, MessageCircle, ShieldCheck } from 'lucide-react'

const labelClass = 'block text-sm font-medium text-text-primary mb-2'
const inputClass =
  'w-full px-4 py-3 border border-gray-300 rounded-button focus:outline-none focus:ring-2 focus:ring-primary-light'

/**
 * Working contact form. Rendered only when FEATURES.contactFormEnabled is on,
 * which is driven by VITE_FORMS_ENABLED so no code change is needed to switch
 * it on. Submissions go to the /api/contact Pages Function, which validates the
 * payload again, checks Turnstile, rate-limits and mails the team.
 */
const ContactForm: React.FC = () => {
  const { t } = useTranslation()
  const { containerRef, token: turnstileToken, status: turnstileStatus, reset: resetTurnstile } = useTurnstile()
  const [notice, setNotice] = React.useState<{ type: 'success' | 'error'; message: string } | null>(null)
  const { register, handleSubmit, reset, formState: { errors, isSubmitting } } = useForm<ContactFormValues>({
    resolver: zodResolver(contactFormSchema),
    defaultValues: { category: 'general', consent: false, honeypot: '' },
  })

  const onSubmit = async (values: ContactFormValues) => {
    if (!turnstileToken) {
      setNotice({ type: 'error', message: t('forms.spam_required') })
      return
    }
    setNotice(null)
    const result = await sendContactEmail(values, turnstileToken)
    if (!result.success) {
      setNotice({ type: 'error', message: result.error || t('contact.error') })
      return
    }
    reset({ category: 'general', consent: false, honeypot: '' })
    resetTurnstile()
    setNotice({ type: 'success', message: t('contact.sent') })
  }

  return (
    <div className="card p-6 md:p-8">
      <h2 className="text-2xl font-bold text-text-primary mb-2">{t('contact.form_heading')}</h2>
      <p className="text-text-muted mb-6">{t('contact.form_note')}</p>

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
          <label htmlFor="contact-honeypot">{t('forms.honeypot')}</label>
          <input id="contact-honeypot" tabIndex={-1} autoComplete="off" {...register('honeypot')} />
        </div>

        <div>
          <label htmlFor="contact-name" className={labelClass}>{t('contact.name')} *</label>
          <input id="contact-name" autoComplete="name" className={inputClass} {...register('name')} aria-invalid={Boolean(errors.name)} />
          {errors.name && <p className="mt-2 text-sm text-error">{errors.name.message}</p>}
        </div>

        <div>
          <label htmlFor="contact-email" className={labelClass}>{t('contact.email')} *</label>
          <input id="contact-email" type="email" autoComplete="email" className={inputClass} {...register('email')} aria-invalid={Boolean(errors.email)} />
          {errors.email && <p className="mt-2 text-sm text-error">{errors.email.message}</p>}
        </div>

        <div>
          <label htmlFor="contact-category" className={labelClass}>{t('contact.select_category')} *</label>
          <select id="contact-category" className={inputClass} {...register('category')} aria-invalid={Boolean(errors.category)}>
            <option value="general">{t('contact.general')}</option>
            <option value="support">{t('contact.support')}</option>
            <option value="press">{t('contact.press')}</option>
            <option value="partnership">{t('contact.partnership')}</option>
            <option value="privacy">{t('contact.privacy_request')}</option>
            <option value="data-correction">{t('contact.data_correction')}</option>
          </select>
          {errors.category && <p className="mt-2 text-sm text-error">{errors.category.message}</p>}
        </div>

        <div>
          <label htmlFor="contact-message" className={labelClass}>{t('contact.message')} *</label>
          <textarea id="contact-message" rows={6} className={inputClass} {...register('message')} aria-invalid={Boolean(errors.message)} />
          {errors.message && <p className="mt-2 text-sm text-error">{errors.message.message}</p>}
        </div>

        <div>
          <label className="flex items-start gap-3 text-sm text-text-muted">
            <input type="checkbox" className="mt-1" {...register('consent')} />
            <span>{t('contact.consent')} *</span>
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
          {isSubmitting ? t('forms.sending') : t('contact.send')}
        </button>
      </form>
    </div>
  )
}

const Contact: React.FC = () => {
  const { t } = useTranslation()

  const routes = [
    { icon: Mail, title: 'General and business enquiries', email: 'hello@findrelief.co.uk', description: 'Questions about Relief, the project, or potential business enquiries.' },
    { icon: MessageCircle, title: 'Support', email: 'support@findrelief.co.uk', description: 'Help with the Relief website or mobile app.' },
    { icon: ShieldCheck, title: 'Privacy and data rights', email: 'privacy@findrelief.co.uk', description: 'Privacy questions and requests about personal information.' },
    { icon: Database, title: 'Facility and data-source enquiries', email: 'data@findrelief.co.uk', description: 'Questions about facility information or data sources.' },
  ]

  return (
    <div>
      <Hero title={t('contact.heading')} description={t('contact.page_description')} />

      <section className="py-16 md:py-24 bg-white">
        <div className="section-container max-w-4xl">
          <div className="mb-10">
            <h2 className="text-2xl md:text-3xl font-bold text-text-primary mb-3">Choose the right contact route</h2>
            <p className="text-text-muted">
              {FEATURES.contactFormEnabled
                ? t('contact.form_available')
                : 'Email is currently the working way to contact Relief.'}
            </p>
          </div>

          <div className={`grid grid-cols-1 md:grid-cols-2 gap-6 ${FEATURES.contactFormEnabled ? 'mb-12' : ''}`}>
            {routes.map(({ icon: Icon, title, email, description }) => (
              <div key={email} className="card p-6">
                <Icon className="w-6 h-6 text-primary-dark mb-4" aria-hidden="true" />
                <h3 className="text-lg font-semibold text-text-primary mb-2">{title}</h3>
                <p className="text-text-muted mb-4">{description}</p>
                <a href={`mailto:${email}`} className="text-primary-dark font-semibold hover:underline break-words">{email}</a>
              </div>
            ))}
          </div>

          {FEATURES.contactFormEnabled && (
            <div className="mb-10">
              <ContactForm />
            </div>
          )}

          {/* Business address only renders when a real address is configured. */}
          {BUSINESS_ADDRESS && (
            <div className="mt-8 rounded-card border border-primary/10 p-6">
              <h2 className="text-lg font-semibold text-text-primary mb-2">Business address</h2>
              <address className="text-text-muted not-italic whitespace-pre-line">{BUSINESS_ADDRESS}</address>
            </div>
          )}

          {!FEATURES.contactFormEnabled && (
            <div className="mt-10 rounded-card bg-primary-dark/5 p-6 md:p-8">
              <h2 className="text-2xl font-bold text-text-primary mb-3">Website contact form</h2>
              <p className="text-text-muted">
                The website contact form is intentionally disabled while secure server-side submission infrastructure is being prepared. Please use the appropriate email address above; no response-time guarantee is made.
              </p>
            </div>
          )}
        </div>
      </section>
    </div>
  )
}

export default Contact
