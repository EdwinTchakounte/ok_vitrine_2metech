import React, { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { motion } from 'framer-motion';
import { ArrowDown, BadgeCheck, CheckCircle2, Loader2, MessageCircle, Send, Smartphone, Tag } from 'lucide-react';
import Honeypot from '../components/ui/Honeypot';
import PageHero from '../components/ui/PageHero';
import { Section, SectionHeader } from '../components/ui/Section';
import PageTransition from '../components/ui/PageTransition';
import Toast from '../components/ui/Toast';
import { cn } from '../lib/cn';
import { leadErrorKey, submitLead } from '../lib/leads';
import { WHATSAPP_URL } from '../lib/links';
import { KITS, formatFcfa } from '../lib/pricing';

const ACTIVITIES = ['electrical', 'hardware', 'electronics', 'sales', 'other'] as const;
const VOLUMES = ['low', 'mid', 'high', 'unknown'] as const;
const BENEFITS = [
  { key: 'demo', icon: Smartphone },
  { key: 'price', icon: Tag },
  { key: 'support', icon: BadgeCheck },
] as const;
const STEPS = ['form', 'call', 'start'] as const;

const EMPTY = {
  name: '',
  phone: '',
  email: '',
  city: '',
  company: '',
  activity: '',
  volume: '',
  message: '',
  website: '',
};

const Distributors: React.FC = () => {
  const { t, i18n } = useTranslation();
  /* Le tableau de bord est lu en français : la demande est rédigée en français quelle que soit la langue du visiteur. */
  const fr = i18n.getFixedT('fr');
  const [isCompany, setIsCompany] = useState(false);
  const [form, setForm] = useState(EMPTY);
  const [loading, setLoading] = useState(false);
  const [sent, setSent] = useState(false);
  const [error, setError] = useState('');

  const change = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>,
  ) => setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    try {
      await submitLead({
        kind: 'partner',
        partner_type: 'distributor',
        name: form.name,
        phone: form.phone,
        email: form.email,
        city: form.city,
        organisation: isCompany ? form.company : 'Particulier',
        message: [
          `Activité : ${fr(`distributors.activities.${form.activity}`)}`,
          form.volume && `Ventes prévues par mois : ${fr(`distributors.volumes.${form.volume}`)}`,
          form.message.trim(),
        ]
          .filter(Boolean)
          .join('\n'),
        website: form.website,
      });
      setForm(EMPTY);
      setSent(true);
    } catch (err) {
      setError(t(leadErrorKey(err)));
    } finally {
      setLoading(false);
    }
  };

  const prices = {
    four: formatFcfa(KITS[0].price, i18n.language),
    seven: formatFcfa(KITS[1].price, i18n.language),
  };

  return (
    <PageTransition>
      <PageHero
        eyebrow={t('distributors.eyebrow')}
        title={t('distributors.title')}
        subtitle={t('distributors.subtitle')}
        aside={
          <img
            src="/images/distributeur-kits.webp"
            alt={t('distributors.imageAlt')}
            width={1000}
            height={750}
            className="w-full rounded-xl border border-white/10 object-cover shadow-soft"
          />
        }
      >
        <a href="#candidature" className="btn-primary btn-lg">
          {t('distributors.cta')}
          <ArrowDown className="h-4 w-4" />
        </a>
        <a
          href={`${WHATSAPP_URL}?text=${encodeURIComponent('Bonjour, je souhaite devenir distributeur EnMKit.')}`}
          target="_blank"
          rel="noopener noreferrer"
          className="btn-accent btn-lg"
        >
          <MessageCircle className="h-4 w-4" />
          {t('distributors.whatsapp')}
        </a>
      </PageHero>

      <Section className="bg-canvas">
        <SectionHeader
          title={t('distributors.benefitsTitle')}
          subtitle={t('distributors.benefitsSubtitle')}
        />
        <div className="mx-auto grid max-w-5xl grid-cols-1 gap-px overflow-hidden rounded-xl border border-line bg-line md:grid-cols-3">
          {BENEFITS.map((b) => (
            <div key={b.key} className="bg-surface p-6 text-center lg:p-7">
              <span className="icon-tile mx-auto h-11 w-11">
                <b.icon className="h-5 w-5" strokeWidth={2} />
              </span>
              <h3 className="mt-4 text-base font-bold text-fg">
                {t(`distributors.benefits.${b.key}.title`)}
              </h3>
              <p className="mt-2 text-[13.5px] leading-relaxed text-fg-muted">
                {t(`distributors.benefits.${b.key}.description`, prices)}
              </p>
            </div>
          ))}
        </div>

        <h2 className="mt-16 text-center text-fluid-2xl font-bold tracking-tighter text-fg">
          {t('distributors.stepsTitle')}
        </h2>
        <ol className="mx-auto mt-8 grid max-w-5xl gap-8 md:grid-cols-3">
          {STEPS.map((step, i) => (
            <li key={step} className="flex gap-4">
              <span className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-brand-blue-600 text-[15px] font-bold text-white">
                {i + 1}
              </span>
              <div>
                <h3 className="text-base font-bold text-fg">{t(`distributors.steps.${step}.title`)}</h3>
                <p className="mt-1 text-[14px] leading-relaxed text-fg-muted">
                  {t(`distributors.steps.${step}.text`)}
                </p>
              </div>
            </li>
          ))}
        </ol>
      </Section>

      <Section id="candidature" className="scroll-mt-20 bg-surface-sunken">
        <SectionHeader title={t('distributors.formTitle')} subtitle={t('distributors.formSubtitle')} />
        {sent ? (
          <motion.div
            initial={{ opacity: 0, scale: 0.97 }}
            animate={{ opacity: 1, scale: 1 }}
            role="status"
            className="mx-auto max-w-lg rounded-xl border border-line bg-surface p-10 text-center shadow-soft"
          >
            <CheckCircle2 className="mx-auto h-12 w-12 text-brand-green-600 dark:text-brand-green-300" />
            <h3 className="mt-5 text-fluid-2xl font-bold tracking-tighter text-fg">
              {t('distributors.successTitle')}
            </h3>
            <p className="mt-3 text-[14.5px] leading-relaxed text-fg-muted">
              {t('distributors.successText')}
            </p>
          </motion.div>
        ) : (
          <form
            onSubmit={submit}
            className="relative mx-auto max-w-3xl space-y-5 rounded-xl border border-line bg-surface p-6 shadow-soft lg:p-9"
          >
            <Honeypot
              value={form.website}
              onChange={(website) => setForm((prev) => ({ ...prev, website }))}
            />
            <fieldset disabled={loading}>
              <legend className="field-label">{t('distributors.fields.profile')}</legend>
              <div className="grid gap-2 sm:grid-cols-2">
                {[false, true].map((company) => (
                  <label
                    key={String(company)}
                    className={cn(
                      'flex cursor-pointer items-center justify-center rounded-md border px-3 py-3 text-center text-[14px] font-semibold transition-colors focus-within:ring-2 focus-within:ring-brand-blue-500/40',
                      isCompany === company
                        ? 'border-brand-blue-500 bg-brand-blue-50 text-brand-blue-700 dark:bg-brand-blue-500/15 dark:text-brand-blue-200'
                        : 'border-line bg-surface text-fg-muted hover:bg-surface-hover',
                    )}
                  >
                    <input
                      type="radio"
                      name="profile"
                      checked={isCompany === company}
                      onChange={() => setIsCompany(company)}
                      className="sr-only"
                    />
                    {t(`distributors.fields.${company ? 'company' : 'individual'}`)}
                  </label>
                ))}
              </div>
            </fieldset>

            <div className="grid gap-5 sm:grid-cols-2">
              {isCompany && (
                <div className="sm:col-span-2">
                  <label htmlFor="company" className="field-label">
                    {t('distributors.fields.companyName')}
                  </label>
                  <input
                    id="company"
                    name="company"
                    required
                    maxLength={160}
                    autoComplete="organization"
                    value={form.company}
                    onChange={change}
                    disabled={loading}
                    placeholder={t('distributors.placeholders.companyName')}
                    className="input-base"
                  />
                </div>
              )}
              <div>
                <label htmlFor="name" className="field-label">
                  {t('distributors.fields.name')}
                </label>
                <input
                  id="name"
                  name="name"
                  required
                  maxLength={160}
                  autoComplete="name"
                  value={form.name}
                  onChange={change}
                  disabled={loading}
                  placeholder={t('contact.form.namePlaceholder')}
                  className="input-base"
                />
              </div>
              <div>
                <label htmlFor="phone" className="field-label">
                  {t('distributors.fields.phone')}
                </label>
                <input
                  id="phone"
                  name="phone"
                  type="tel"
                  required
                  maxLength={32}
                  pattern="[+0-9 \(\).\-]{8,32}"
                  autoComplete="tel"
                  value={form.phone}
                  onChange={change}
                  disabled={loading}
                  placeholder={t('contact.form.phonePlaceholder')}
                  className="input-base"
                />
              </div>
              <div>
                <label htmlFor="city" className="field-label">
                  {t('distributors.fields.city')}
                </label>
                <input
                  id="city"
                  name="city"
                  required
                  maxLength={120}
                  value={form.city}
                  onChange={change}
                  disabled={loading}
                  placeholder={t('contact.form.cityPlaceholder')}
                  className="input-base"
                />
              </div>
              <div>
                <label htmlFor="activity" className="field-label">
                  {t('distributors.fields.activity')}
                </label>
                <select
                  id="activity"
                  name="activity"
                  required
                  value={form.activity}
                  onChange={change}
                  disabled={loading}
                  className="input-base"
                >
                  <option value="">{t('contact.form.choose')}</option>
                  {ACTIVITIES.map((a) => (
                    <option key={a} value={a}>
                      {t(`distributors.activities.${a}`)}
                    </option>
                  ))}
                </select>
              </div>
              <div className="sm:col-span-2">
                <label htmlFor="volume" className="field-label">
                  {t('distributors.fields.volume')}
                </label>
                <select
                  id="volume"
                  name="volume"
                  value={form.volume}
                  onChange={change}
                  disabled={loading}
                  className="input-base"
                >
                  <option value="">{t('contact.form.choose')}</option>
                  {VOLUMES.map((v) => (
                    <option key={v} value={v}>
                      {t(`distributors.volumes.${v}`)}
                    </option>
                  ))}
                </select>
              </div>
              <div className="sm:col-span-2">
                <label htmlFor="email" className="field-label">
                  {t('distributors.fields.email')}
                </label>
                <input
                  id="email"
                  name="email"
                  type="email"
                  maxLength={255}
                  autoComplete="email"
                  value={form.email}
                  onChange={change}
                  disabled={loading}
                  placeholder={t('installers.placeholders.email')}
                  className="input-base"
                />
              </div>
              <div className="sm:col-span-2">
                <label htmlFor="message" className="field-label">
                  {t('distributors.fields.message')}
                </label>
                <textarea
                  id="message"
                  name="message"
                  rows={4}
                  maxLength={3500}
                  value={form.message}
                  onChange={change}
                  disabled={loading}
                  placeholder={t('distributors.placeholders.message')}
                  className="input-base resize-none"
                />
              </div>
            </div>

            <button type="submit" disabled={loading} className="btn-primary btn-lg w-full">
              {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Send className="h-4 w-4" />}
              <span>{t(loading ? 'contact.form.sending' : 'distributors.submit')}</span>
            </button>
          </form>
        )}
      </Section>

      <Toast open={!!error} variant="error" title={error} onClose={() => setError('')} />
    </PageTransition>
  );
};

export default Distributors;
