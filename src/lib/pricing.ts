/** Prix publics du kit EnMKit, en FCFA. Garder identiques à KIT_PRICES (API : app/modules/leads/schemas.py). */
export const KITS = [
  { lines: 4, price: 150_000 },
  { lines: 7, price: 190_000 },
] as const;

export const formatFcfa = (value: number, lang: string) =>
  `${value.toLocaleString(lang.startsWith('fr') ? 'fr-FR' : 'en-US')} FCFA`;
