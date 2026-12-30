import React, { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useSearchParams } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  MapPin,
  Phone,
  Mail,
  MessageCircle,
  Send,
  User,
  MessageSquare,
  Loader2,
} from 'lucide-react';
import Honeypot from '../components/ui/Honeypot';
import { PARTNER_TYPES, leadErrorKey, submitLead } from '../lib/leads';
import { KITS, formatFcfa } from '../lib/pricing';
import { cn } from '../lib/cn';
import PageHero from '../components/ui/PageHero';
import { Section } from '../components/ui/Section';
import PageTransition from '../components/ui/PageTransition';
import Toast, { ToastVariant } from '../components/ui/Toast';
import { WHATSAPP_URL } from '../lib/links';

const KINDS = ['order', 'partner', 'contact'] as const;
type ContactKind = (typeof KINDS)[number];

const Contact: React.FC = () => {
  const { t, i18n } = useTranslation();
  const [searchParams] = useSearchParams();
  /* Liens profonds : `?type=order&kit=7`, `?type=partner`, `?subject=…`. */
  const typeParam = searchParams.get('type');
  const [kind, setKind] = useState<ContactKind>(
    KINDS.find((k) => k === typeParam) ?? 'contact',
  );
  const emptyForm = {
    name: '',
    phone: '',
    email: '',
    city: '',
    organisation: '',
    partnerType: '',
    kit: searchParams.get('kit') === '7' ? '7' : '4',
    quantity: '1',
    subject: (searchParams.get('subject') ?? '').slice(0, 120),
    message: '',
    website: '',
  };
  const [formData, setFormData] = useState(emptyForm);
  const [loading, setLoading] = useState(false);
  const [toast, setToast] = useState<{
    open: boolean;
    variant: ToastVariant;
    title: string;
    description?: string;
  }>({ open: false, variant: 'success', title: '' });

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>,
  ) => {
    setFormData((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      await submitLead({
        kind,
        name: formData.name,
        phone: formData.phone,
        email: formData.email,
        message: formData.message,
        website: formData.website,
        ...(kind === 'contact' && { subject: formData.subject }),
        ...(kind !== 'contact' && { city: formData.city }),
        ...(kind === 'order' && {
          kit_lines: Number(formData.kit),
          quantity: Number(formData.quantity),
        }),
        ...(kind === 'partner' && {
          organisation: formData.organisation,
          partner_type: formData.partnerType,
        }),
      });
      setToast({
        open: true,
        variant: 'success',
        title: t('contact.form.successTitle'),
        description: t('contact.form.successText'),
      });
      setFormData({ ...emptyForm, subject: '' });
    } catch (error) {
      setToast({ open: true, variant: 'error', title: t(leadErrorKey(error)) });
    } finally {
      setLoading(false);
    }
  };

  const contactInfo = [
    { icon: MapPin, label: t('contact.labels.address'), value: t('contact.address') },
    { icon: Phone, label: t('contact.labels.phone'), value: t('contact.phone') },
    { icon: Mail, label: t('contact.labels.email'), value: t('contact.email') },
    {
      icon: MessageCircle,
      label: t('contact.labels.whatsapp'),
      value: t('contact.phone'),
    },
  ];

  return (
    <PageTransition>
      <PageHero
        eyebrow={t('contact.eyebrow')}
        title={t('contact.title')}
        subtitle={t('contact.subtitle')}
      />

      <Section className="bg-canvas">
        <div className="grid gap-10 lg:grid-cols-12 lg:gap-12">
          {/* Info */}
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.55, ease: [0.16, 1, 0.3, 1] }}
            className="lg:col-span-5"
          >
            <h2 className="text-fluid-2xl font-bold tracking-tighter text-fg">
              {t('contact.eyebrow')}
            </h2>
            <div className="rule-brand mt-4" aria-hidden="true" />

            <ul className="mt-7 grid grid-cols-1 gap-px overflow-hidden rounded-xl border border-line bg-line">
              {contactInfo.map((info) => (
                <li
                  key={info.label}
                  className="flex items-start gap-3.5 bg-surface p-4 transition-colors hover:bg-surface-hover"
                >
                  <span className="icon-tile h-10 w-10 shrink-0">
                    <info.icon className="h-[18px] w-[18px]" strokeWidth={2} />
                  </span>
                  <div className="min-w-0">
                    <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-fg-subtle">
                      {info.label}
                    </p>
                    <p className="mt-1 break-words text-[14px] font-medium text-fg">
                      {info.value}
                    </p>
                  </div>
                </li>
              ))}
            </ul>

            {/* WhatsApp */}
            <div className="mt-6 rounded-xl border border-brand-green-200 bg-brand-green-50 p-5 dark:border-brand-green-500/25 dark:bg-brand-green-500/10">
              <div className="flex items-center gap-3">
                <span className="inline-flex h-10 w-10 items-center justify-center rounded-md bg-emerald-500 text-white">
                  <MessageCircle className="h-[18px] w-[18px]" />
                </span>
                <h3 className="text-[15px] font-bold text-fg">{t('contact.directWa')}</h3>
              </div>
              <p className="mt-3 text-[13.5px] leading-relaxed text-fg-muted text-just">
                {t('contact.directWaText')}
              </p>
              <a
                href={`${WHATSAPP_URL}?text=Bonjour`}
                target="_blank"
                rel="noopener noreferrer"
                className="btn-accent btn-md mt-4"
              >
                <MessageCircle className="h-4 w-4" />
                {t('contact.openWa')}
              </a>
            </div>
          </motion.div>

          {/* Form */}
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.55, delay: 0.1, ease: [0.16, 1, 0.3, 1] }}
            className="lg:col-span-7"
          >
            <div className="rounded-xl border border-line bg-surface p-6 shadow-soft lg:p-8">
              <h3 className="text-fluid-xl font-bold tracking-tighter text-fg">
                {t('contact.formTitle')}
              </h3>
              <div className="hairline my-6" aria-hidden="true" />

              <form onSubmit={handleSubmit} className="relative space-y-5">
                <Honeypot
                  value={formData.website}
                  onChange={(website) => setFormData((prev) => ({ ...prev, website }))}
                />
                <fieldset>
                  <legend className="field-label">{t('contact.form.kind')}</legend>
                  <div className="grid gap-2 sm:grid-cols-3">
                    {KINDS.map((k) => (
                      <label
                        key={k}
                        className={cn(
                          'flex cursor-pointer items-center justify-center rounded-md border px-3 py-2.5 text-center text-[13.5px] font-semibold transition-colors focus-within:ring-2 focus-within:ring-brand-blue-500/40',
                          kind === k
                            ? 'border-brand-blue-500 bg-brand-blue-50 text-brand-blue-700 dark:bg-brand-blue-500/15 dark:text-brand-blue-200'
                            : 'border-line bg-surface text-fg-muted hover:bg-surface-hover',
                        )}
                      >
                        <input
                          type="radio"
                          name="kind"
                          value={k}
                          checked={kind === k}
                          onChange={() => setKind(k)}
                          className="sr-only"
                        />
                        {t(`contact.form.kinds.${k}`)}
                      </label>
                    ))}
                  </div>
                </fieldset>

                {kind === 'order' && (
                  <div className="grid gap-5 sm:grid-cols-[2fr_1fr]">
                    <div>
                      <label htmlFor="kit" className="field-label">
                        {t('contact.form.kit')}
                      </label>
                      <select id="kit" name="kit" value={formData.kit} onChange={handleChange} className="input-base">
                        {KITS.map((k) => (
                          <option key={k.lines} value={k.lines}>
                            {t('pricing.kit', { lines: k.lines })} · {formatFcfa(k.price, i18n.language)}
                          </option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label htmlFor="quantity" className="field-label">
                        {t('contact.form.quantity')}
                      </label>
                      <input
                        id="quantity"
                        name="quantity"
                        type="number"
                        min={1}
                        max={1000}
                        required
                        value={formData.quantity}
                        onChange={handleChange}
                        className="input-base"
                      />
                    </div>
                  </div>
                )}

                {kind === 'partner' && (
                  <div className="grid gap-5 sm:grid-cols-2">
                    <div>
                      <label htmlFor="organisation" className="field-label">
                        {t('contact.form.organisation')}
                      </label>
                      <input
                        id="organisation"
                        name="organisation"
                        type="text"
                        required
                        maxLength={160}
                        value={formData.organisation}
                        onChange={handleChange}
                        placeholder={t('contact.form.organisationPlaceholder')}
                        className="input-base"
                      />
                    </div>
                    <div>
                      <label htmlFor="partnerType" className="field-label">
                        {t('contact.form.partnerType')}
                      </label>
                      <select
                        id="partnerType"
                        name="partnerType"
                        required
                        value={formData.partnerType}
                        onChange={handleChange}
                        className="input-base"
                      >
                        <option value="">{t('contact.form.choose')}</option>
                        {PARTNER_TYPES.map((p) => (
                          <option key={p} value={p}>
                            {t(`contact.form.partnerTypes.${p}`)}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>
                )}

                <div>
                  <label htmlFor="name" className="field-label">
                    {t('contact.form.name')}
                  </label>
                  <div className="relative">
                    <input
                      id="name"
                      name="name"
                      type="text"
                      required
                      value={formData.name}
                      onChange={handleChange}
                      placeholder={t('contact.form.namePlaceholder')}
                      className="input-base input-with-icon"
                    />
                    <User className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-fg-subtle" />
                  </div>
                </div>

                <div className="grid gap-5 sm:grid-cols-2">
                  <div>
                    <label htmlFor="phone" className="field-label">
                      {t('contact.form.phone')}
                    </label>
                    <div className="relative">
                      <input
                        id="phone"
                        name="phone"
                        type="tel"
                        required
                        value={formData.phone}
                        onChange={handleChange}
                        placeholder={t('contact.form.phonePlaceholder')}
                        className="input-base input-with-icon"
                      />
                      <Phone className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-fg-subtle" />
                    </div>
                  </div>
                  {kind === 'contact' ? (
                    <div>
                      <label htmlFor="subject" className="field-label">
                        {t('contact.form.subject')}
                      </label>
                      <input
                        id="subject"
                        name="subject"
                        type="text"
                        required
                        value={formData.subject}
                        onChange={handleChange}
                        placeholder={t('contact.form.subjectPlaceholder')}
                        className="input-base"
                      />
                    </div>
                  ) : (
                    <div>
                      <label htmlFor="city" className="field-label">
                        {t('contact.form.city')}
                      </label>
                      <input
                        id="city"
                        name="city"
                        type="text"
                        required={kind === 'order'}
                        maxLength={120}
                        value={formData.city}
                        onChange={handleChange}
                        placeholder={t('contact.form.cityPlaceholder')}
                        className="input-base"
                      />
                    </div>
                  )}
                </div>

                <div>
                  <label htmlFor="email" className="field-label">
                    {t('contact.form.email')}
                  </label>
                  <input
                    id="email"
                    name="email"
                    type="email"
                    maxLength={255}
                    value={formData.email}
                    onChange={handleChange}
                    placeholder={t('installers.placeholders.email')}
                    className="input-base"
                  />
                </div>

                <div>
                  <label htmlFor="message" className="field-label">
                    {t(kind === 'order' ? 'contact.form.messageOptional' : 'contact.form.message')}
                  </label>
                  <div className="relative">
                    <textarea
                      id="message"
                      name="message"
                      required={kind !== 'order'}
                      maxLength={4000}
                      rows={6}
                      value={formData.message}
                      onChange={handleChange}
                      placeholder={t('contact.form.messagePlaceholder')}
                      className="input-base input-with-icon resize-none"
                    />
                    <MessageSquare className="pointer-events-none absolute left-3 top-3 h-4 w-4 text-fg-subtle" />
                  </div>
                </div>

                <button type="submit" disabled={loading} className="btn-primary btn-lg w-full">
                  {loading ? (
                    <>
                      <Loader2 className="h-4 w-4 animate-spin" />
                      <span>{t('contact.form.sending')}</span>
                    </>
                  ) : (
                    <>
                      <Send className="h-4 w-4" />
                      <span>{t('contact.form.send')}</span>
                    </>
                  )}
                </button>
              </form>
            </div>
          </motion.div>
        </div>
      </Section>

      {/* Map */}
      <Section className="bg-surface-sunken">
        <div className="mx-auto mb-10 max-w-2xl text-center">
          <h2 className="text-fluid-2xl font-bold tracking-tighter text-fg">
            {t('contact.mapTitle')}
          </h2>
          <p className="mt-3 text-[14.5px] leading-relaxed text-fg-muted">
            {t('contact.mapSubtitle')}
          </p>
        </div>

        <div className="aspect-[16/9] overflow-hidden rounded-xl border border-line bg-surface shadow-soft sm:aspect-[16/7]">
          <iframe
            title="Bafoussam map"
            src="https://www.google.com/maps?q=Mairie+de+Bafoussam,+Cameroun&output=embed"
            className="h-full w-full"
            loading="lazy"
            referrerPolicy="no-referrer-when-downgrade"
          />
        </div>
      </Section>

      <Toast
        open={toast.open}
        variant={toast.variant}
        title={toast.title}
        description={toast.description}
        onClose={() => setToast((s) => ({ ...s, open: false }))}
      />
    </PageTransition>
  );
};

export default Contact;
