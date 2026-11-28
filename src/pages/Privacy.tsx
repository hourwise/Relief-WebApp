import React from 'react'
import { Link } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import Hero from '@/components/Hero'
import { BUSINESS_ADDRESS, FEATURES } from '@/lib/config'
import { AlertCircle } from 'lucide-react'

const Privacy: React.FC = () => {
  const { t } = useTranslation()

  return (
    <div>
      <Hero title={t('privacy.heading')} description={t('privacy.page_description')} />

      <section className="py-16 md:py-24 bg-white">
        <div className="section-container max-w-3xl">
          {FEATURES.legalReviewPending && (
            <div className="mb-8 p-4 md:p-6 bg-warning/10 border-l-4 border-warning rounded flex gap-4">
              <AlertCircle className="w-6 h-6 text-warning flex-shrink-0 mt-0.5" aria-hidden="true" />
              <div>
                <p className="font-semibold text-text-primary">LEGAL REVIEW REQUIRED</p>
                <p className="text-sm text-text-muted mt-2">
                  This page describes the current product and service position. Final legal review of the operator details, provider arrangements, and retention wording remains outstanding.
                </p>
              </div>
            </div>
          )}

          <p className="text-sm text-text-muted mb-8">Last updated: 28 November 2026</p>

          <div className="space-y-12">
            <section>
              <h2 className="text-2xl font-bold text-text-primary mb-4">Who is responsible for your information?</h2>
              <p className="text-text-muted mb-3">Relief is operated by <strong>Phil Geran trading as PCGsoft</strong>, a UK sole trader.</p>
              <p className="text-text-muted mb-3">For privacy and data-protection questions, email <a href="mailto:privacy@findrelief.co.uk" className="text-primary-dark hover:underline">privacy@findrelief.co.uk</a>. For questions from app stores or general support, use <a href="mailto:support@findrelief.co.uk" className="text-primary-dark hover:underline">support@findrelief.co.uk</a>.</p>
              {BUSINESS_ADDRESS ? <address className="text-text-muted not-italic whitespace-pre-line">{BUSINESS_ADDRESS}</address> : <p className="text-text-muted">The public business address is supplied through private production configuration.</p>}
            </section>

            <section>
              <h2 className="text-2xl font-bold text-text-primary mb-4">This website</h2>
              <p className="text-text-muted mb-4">The public website is an informational site about Relief. Contact, GDPR, and Report Bug forms are disabled; the site does not currently collect submissions through those forms. Visitors can contact Relief by email using the addresses published on the <Link to="/contact" className="text-primary-dark hover:underline">Contact page</Link>.</p>
              <p className="text-text-muted mb-4">The website does not intentionally include an analytics package, advertising pixel, or dedicated crash-reporting SDK. No non-essential cookies are intentionally set by the site.</p>
              <p className="text-text-muted">The website is hosted and delivered through Cloudflare Pages and related Cloudflare DNS, CDN, security, and proxy services. The site currently loads fonts from Google Fonts, which causes your browser to make technical requests to Google’s font service. These providers’ own terms and notices govern their processing; no UK-only hosting or transfer guarantee is made here.</p>
            </section>

            <section>
              <h2 className="text-2xl font-bold text-text-primary mb-4">Account information</h2>
              <p className="text-text-muted mb-4">An account is optional. You can search for and view facilities in the Relief mobile app without signing in; the app uses Supabase email/password authentication, and the account email or auth identity, display name and profile information are processed only for signed-in users, to support sign-in, account settings, and user-linked features. The sign-in session is stored on your device in the app’s standard local storage.</p>
              <p className="text-text-muted">Relief’s mobile-app backend (account information and user-linked records) is hosted by Supabase in the EU (region eu-central-1). Supabase acts as a data processor acting on Relief’s instruction; its privacy notice is at <a href="https://supabase.com/privacy-policy" className="text-primary-dark hover:underline">supabase.com/privacy-policy</a>, and its subprocessor list and Relief’s data-processing agreement with it are available on request. No UK-only hosting or transfer guarantee beyond the EU region is stated here.</p>
            </section>

            <section>
              <h2 className="text-2xl font-bold text-text-primary mb-4">Location and facility discovery</h2>
              <p className="text-text-muted mb-4">The mobile app may use foreground device location, including fine or coarse location where available, to find and sort nearby public facilities. Location coordinates may be sent to Relief’s Supabase-backed facility queries or nearest-facility service for that search. The current product does not describe this as continuous or background tracking.</p>
              <p className="text-text-muted mb-4">Search and map-view coordinates are used for that request and are not written to Relief’s facility database. If you submit a new facility, the coordinates captured at submission become part of the proposed facility record and are kept with your account until you delete it.</p>
              <p className="text-text-muted">Search text you type is sent to our backend to produce results and is not stored in Relief’s own tables. To limit abuse, the type of action, your account identifier and a timestamp are recorded for a rolling window.</p>
            </section>

            <section>
              <h2 className="text-2xl font-bold text-text-primary mb-4">Saved places and community data</h2>
              <p className="text-text-muted mb-4">Authenticated users may create user-linked favourites and community records such as facility submissions, facility reports, temporary reports, corrections, access-code contributions, and governed badges. These contributions are subject to server-side moderation or other controls. They do not automatically publish or alter canonical facility information.</p>
              <p className="text-text-muted">The public website does not currently accept anonymous facility submissions, reviews, or community reports.</p>
            </section>

            <section>
              <h2 className="text-2xl font-bold text-text-primary mb-4">Maps and external navigation</h2>
              <p className="text-text-muted mb-4">The app embeds the Google Maps SDK for Android to display maps and your approximate position; the SDK’s own processing is governed by Google’s terms and privacy notice (<a href="https://policies.google.com/privacy" className="text-primary-dark hover:underline">policies.google.com/privacy</a>). The app may also convert your current coordinates into a place label using the device geocoder.</p>
              <p className="text-text-muted">The mobile app can also hand map or directions requests to Google Maps on Android. Google’s own services may process information under Google’s terms and privacy notices when you use that handoff. Relief does not control those external services.</p>
            </section>

            <section>
              <h2 className="text-2xl font-bold text-text-primary mb-4">Account deletion</h2>
              <p className="text-text-muted mb-4">Signed-in users can open <strong>Profile → Delete account</strong> in the app. Recent authentication and explicit confirmation are required. The app reports success only after the server confirms the account cleanup and sign-in account removal. Normally, governed account-linked application data is removed; public or canonical facility and provenance information may remain where appropriate with personal attribution removed or anonymised.</p>
              <p className="text-text-muted">Accounts associated with subscription or payment-history records currently fail closed while retention and anonymisation treatment for that history remains unresolved. See the public <Link to="/delete-account" className="text-primary-dark hover:underline">account-deletion page</Link> for the full route and contact option. Deletion is not reported as successful in the blocked case.</p>
            </section>

            <section>
              <h2 className="text-2xl font-bold text-text-primary mb-4">Data access and export</h2>
              <p className="text-text-muted">An authenticated user can open <strong>Profile → Privacy &amp; Data → Download my data</strong>. The app produces a versioned, machine-readable JSON export in memory that can be saved or shared through normal device facilities. It includes relevant account-linked Relief data, but excludes passwords, tokens, and other authentication secrets; unrelated canonical, import, or provenance datasets are not dumped; and protected internal details, including some moderation-summary information, may be omitted. Requesting an export does not modify or delete the account.</p>
            </section>

            <section>
              <h2 className="text-2xl font-bold text-text-primary mb-4">Features not currently public</h2>
              <p className="text-text-muted">RevenueCat subscriptions and payments, OAuth, public photo Storage, remote push notifications, review submission, and automatic publication of community changes are not described here as active public capabilities. No dedicated mobile analytics or crash-reporting platform has been verified.</p>
            </section>

            <section>
              <h2 className="text-2xl font-bold text-text-primary mb-4">Children</h2>
              <p className="text-text-muted">The Service is not directed at children under 13 and we do not knowingly design features for them. If we learn a child under 13 has created an account, contact us at <a href="mailto:privacy@findrelief.co.uk" className="text-primary-dark hover:underline">privacy@findrelief.co.uk</a> and we will delete it.</p>
            </section>

            <section>
              <h2 className="text-2xl font-bold text-text-primary mb-4">How long app data is kept</h2>
              <p className="text-text-muted mb-4">Account-linked records (favourites, submissions, corrections, reports) are kept until you delete your account. Temporary reports stop being shown after their expiry period (one to twenty-four hours depending on type) but are retained, marked expired, until account deletion.</p>
              <p className="text-text-muted">Supabase request logs are kept for up to 7 days and then deleted automatically. Database backups made by our hosting provider are kept for up to 7 days, so information you delete from the app can remain in a backup for up to 7 days before it is overwritten. Backups are used only to restore the service after a fault.</p>
            </section>

            <section>
              <h2 className="text-2xl font-bold text-text-primary mb-4">Email correspondence and retention</h2>
              <p className="text-text-muted mb-4">If you email hello@findrelief.co.uk, support@findrelief.co.uk, privacy@findrelief.co.uk, or data@findrelief.co.uk, Relief may process the sender name, sender email address, message contents, attachments, and other information you choose to provide. This may be used to respond to support, privacy, deletion, facility, or data-source enquiries.</p>
              <p className="text-text-muted">Direct email may be handled through Cloudflare Email Routing and destination mailboxes used to receive correspondence. We keep correspondence only for as long as reasonably needed for the enquiry, support issue, legal obligation, dispute, or appropriate business record. We delete correspondence 12 months after the enquiry is closed, unless we need to keep it longer to meet a legal obligation or to deal with a dispute or legal claim.</p>
            </section>

            <section>
              <h2 className="text-2xl font-bold text-text-primary mb-4">Your rights</h2>
              <p className="text-text-muted mb-3">Depending on the circumstances and applicable law, you may have rights to access, correct, erase, restrict, object to, or receive a copy of your personal information, and to withdraw consent where processing relies on consent. Some rights have conditions or exceptions.</p>
              <p className="text-text-muted">See the <Link to="/gdpr" className="text-primary-dark hover:underline">GDPR and data-rights page</Link> or email <a href="mailto:privacy@findrelief.co.uk" className="text-primary-dark hover:underline">privacy@findrelief.co.uk</a>. You can also complain to the <a href="https://ico.org.uk/make-a-complaint/" className="text-primary-dark hover:underline">UK Information Commissioner’s Office</a>.</p>
            </section>
          </div>
        </div>
      </section>
    </div>
  )
}

export default Privacy
