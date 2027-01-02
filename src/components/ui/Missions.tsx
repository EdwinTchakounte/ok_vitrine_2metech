import React from 'react';
import { useTranslation } from 'react-i18next';
import { Section, SectionHeader } from './Section';

const KEYS = ['one', 'two', 'three', 'four'] as const;

/** Missions d'un partenaire. Les conditions se discutent en privé : rien ici sur les remises ni les tarifs de pose. */
const Missions: React.FC<{ ns: 'distributors' | 'installers'; className?: string }> = ({ ns, className }) => {
  const { t } = useTranslation();
  return (
    <Section className={className}>
      <SectionHeader title={t(`${ns}.missionsTitle`)} subtitle={t(`${ns}.missionsSubtitle`)} />
      <ol className="mx-auto grid max-w-5xl gap-x-12 gap-y-9 md:grid-cols-2">
        {KEYS.map((key, i) => (
          <li key={key} className="flex gap-4">
            <span className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-brand-blue-600 text-[15px] font-bold text-white">
              {i + 1}
            </span>
            <div>
              <h3 className="text-base font-bold text-fg">{t(`${ns}.missions.${key}.title`)}</h3>
              <p className="mt-1 text-[14.5px] leading-relaxed text-fg-muted">
                {t(`${ns}.missions.${key}.text`)}
              </p>
            </div>
          </li>
        ))}
      </ol>
    </Section>
  );
};

export default Missions;
