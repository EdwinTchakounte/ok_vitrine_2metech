import React from 'react';
import { useTranslation } from 'react-i18next';
import { ArrowRight, Check } from 'lucide-react';
import { Section, SectionHeader } from './ui/Section';
import { ButtonLink } from './ui/Button';
import { KITS, formatFcfa } from '../lib/pricing';

const POINTS = ['units', 'remote', 'tracking'] as const;

/** Tarifs publics des kits, avec accès direct au formulaire de commande. */
const PricingSection: React.FC<{ className?: string }> = ({ className = 'bg-canvas' }) => {
  const { t, i18n } = useTranslation();
  return (
    <Section id="tarifs" className={className}>
      <SectionHeader
        eyebrow={t('pricing.eyebrow')}
        title={t('pricing.title')}
        subtitle={t('pricing.subtitle')}
      />
      <div className="mx-auto grid max-w-4xl gap-5 md:grid-cols-2">
        {KITS.map((kit) => (
          <div key={kit.lines} className="card flex flex-col p-6 lg:p-8">
            <h3 className="text-lg font-bold text-fg">{t('pricing.kit', { lines: kit.lines })}</h3>
            <p className="mt-1 text-[13.5px] text-fg-muted">{t(`pricing.for.${kit.lines}`)}</p>
            <p className="mt-5 text-fluid-3xl font-bold leading-none tabular-nums tracking-tighter text-brand-blue-600 dark:text-brand-blue-300">
              {formatFcfa(kit.price, i18n.language)}
            </p>
            <ul className="mb-7 mt-6 space-y-2.5 text-[13.5px] text-fg-muted">
              <li className="flex items-start gap-2.5">
                <Check className="mt-0.5 h-4 w-4 shrink-0 text-brand-green-500" strokeWidth={2.5} />
                {t('pricing.points.lines', { lines: kit.lines })}
              </li>
              {POINTS.map((p) => (
                <li key={p} className="flex items-start gap-2.5">
                  <Check className="mt-0.5 h-4 w-4 shrink-0 text-brand-green-500" strokeWidth={2.5} />
                  {t(`pricing.points.${p}`)}
                </li>
              ))}
            </ul>
            <div className="mt-auto">
              <ButtonLink
                to={`/contact?type=order&kit=${kit.lines}`}
                variant="primary"
                size="lg"
                fullWidth
                iconRight={<ArrowRight className="h-4 w-4" />}
              >
                {t('pricing.order')}
              </ButtonLink>
            </div>
          </div>
        ))}
      </div>
      <p className="mt-6 text-center text-[13px] text-fg-subtle">{t('pricing.note')}</p>
    </Section>
  );
};

export default PricingSection;
