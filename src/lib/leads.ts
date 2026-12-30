import { PLATFORM_LINKS } from './links';

/** Demandes envoyées à l'API EnMKit (POST /api/v1/public/leads), suivies dans le tableau de bord. */
export type LeadKind = 'contact' | 'order' | 'partner' | 'installer' | 'newsletter';
export type FileSlot = 'cni' | 'cv' | 'document';

export const PARTNER_TYPES = [
  'distributor',
  'installer_company',
  'institution',
  'ngo',
  'investor',
  'other',
] as const;

export interface LeadPayload {
  kind: LeadKind;
  name?: string;
  phone?: string;
  email?: string;
  city?: string;
  organisation?: string;
  subject?: string;
  message?: string;
  kit_lines?: number;
  quantity?: number;
  partner_type?: string;
  profession?: string;
  experience?: string;
  /** Champ piège contre les robots : toujours vide pour un humain. */
  website?: string;
}

export interface LeadCreated {
  id: number | null;
  upload_token: string | null;
}

/** `code` : clé de traduction sous `leadErrors`. */
export class LeadError extends Error {
  constructor(public code: 'network' | 'invalid' | 'tooMany' | 'fileSize' | 'fileType' | 'expired') {
    super(code);
  }
}

const ENDPOINT = `${PLATFORM_LINKS.api}/api/v1/public/leads`;
const SOURCE_KEY = '2metech-source';

/** Mémorise la campagne d'arrivée (utm_source / utm_campaign) pour la session. */
export function rememberSource() {
  try {
    const params = new URLSearchParams(window.location.search);
    const source = [params.get('utm_source'), params.get('utm_campaign')].filter(Boolean).join(' / ');
    if (source) sessionStorage.setItem(SOURCE_KEY, source.slice(0, 120));
  } catch {
    /* stockage indisponible : la demande part sans source */
  }
}

function readSource(): string | undefined {
  try {
    return sessionStorage.getItem(SOURCE_KEY) ?? undefined;
  } catch {
    return undefined;
  }
}

async function call(url: string, init: RequestInit): Promise<Response> {
  let res: Response;
  try {
    res = await fetch(url, init);
  } catch {
    throw new LeadError('network');
  }
  if (res.ok) return res;
  if (res.status === 403) throw new LeadError('expired');
  if (res.status === 413) throw new LeadError('fileSize');
  if (res.status === 415) throw new LeadError('fileType');
  if (res.status === 422) throw new LeadError('invalid');
  if (res.status === 429) throw new LeadError('tooMany');
  throw new LeadError('network');
}

export async function submitLead(payload: LeadPayload): Promise<LeadCreated> {
  const res = await call(ENDPOINT, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ ...payload, source: readSource() }),
  });
  return res.json();
}

export async function uploadLeadFile(lead: LeadCreated, slot: FileSlot, file: File): Promise<void> {
  await call(`${ENDPOINT}/${lead.id}/files/${slot}`, {
    method: 'PUT',
    headers: {
      'Content-Type': file.type || 'application/octet-stream',
      'X-Upload-Token': lead.upload_token ?? '',
    },
    body: file,
  });
}

export const leadErrorKey = (error: unknown) =>
  `leadErrors.${error instanceof LeadError ? error.code : 'network'}`;
