import React from 'react';

/** Champ piège : hors écran et hors tabulation, seuls les robots le remplissent. */
const Honeypot: React.FC<{ value: string; onChange: (value: string) => void }> = ({ value, onChange }) => (
  <div className="absolute -left-[9999px] h-px w-px overflow-hidden" aria-hidden="true">
    <input
      type="text"
      name="website"
      tabIndex={-1}
      autoComplete="off"
      value={value}
      onChange={(e) => onChange(e.target.value)}
    />
  </div>
);

export default Honeypot;
