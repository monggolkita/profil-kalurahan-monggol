import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { INITIAL_VILLAGE_DB, REAL_MONGGOL_PADUKUHAN } from '@/src/data/monggolData';
import type { VillageDatabase } from '@/src/types/village';

export const DATA_DIR = path.resolve(process.cwd(), '.data');
export const UPLOADS_DIR = path.resolve(DATA_DIR, 'uploads');
export const DB_FILE = path.resolve(DATA_DIR, 'village-db.json');
export const AUTH_FILE = path.resolve(DATA_DIR, 'auth.json');

const LEGACY_DUMMY_PADUKUHAN_RE = /^Padukuhan Monggol (?:I|II|III|IV|V|VI|VII|VIII|IX|X)$/i;

export function ensureStorageDirs(): void {
  fs.mkdirSync(DATA_DIR, { recursive: true });
  fs.mkdirSync(UPLOADS_DIR, { recursive: true });
}

export function readLocalDb(): VillageDatabase {
  ensureStorageDirs();
  if (!fs.existsSync(DB_FILE)) {
    const initial = structuredClone(INITIAL_VILLAGE_DB);
    fs.writeFileSync(DB_FILE, JSON.stringify(initial, null, 2), 'utf-8');
    return initial;
  }
  try {
    const raw = fs.readFileSync(DB_FILE, 'utf-8');
    const parsed = JSON.parse(raw) as VillageDatabase;
    const currentPads = parsed?.infographics?.padukuhanList;
    if (
      parsed?.infographics &&
      (!Array.isArray(currentPads) ||
        currentPads.length === 0 ||
        currentPads.every((p) => LEGACY_DUMMY_PADUKUHAN_RE.test(String(p.namePlaceholder || '').trim())))
    ) {
      parsed.infographics.padukuhanList = structuredClone(REAL_MONGGOL_PADUKUHAN);
      fs.writeFileSync(DB_FILE, JSON.stringify(parsed, null, 2), 'utf-8');
    }
    return parsed;
  } catch {
    const fallback = structuredClone(INITIAL_VILLAGE_DB);
    fs.writeFileSync(DB_FILE, JSON.stringify(fallback, null, 2), 'utf-8');
    return fallback;
  }
}

export function writeLocalDb(db: VillageDatabase): void {
  ensureStorageDirs();
  fs.writeFileSync(DB_FILE, JSON.stringify(db, null, 2), 'utf-8');
}

export function sanitizeHttpUrl(raw?: string): string | undefined {
  if (!raw || !raw.trim()) return undefined;
  const trimmed = raw.trim();
  if (
    trimmed.startsWith('/api/uploads/') ||
    trimmed.startsWith('/uploads/') ||
    trimmed.startsWith('/images/')
  ) {
    return trimmed;
  }
  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol === 'https:' || parsed.protocol === 'http:') {
      return parsed.toString();
    }
    return undefined;
  } catch {
    return undefined;
  }
}

export function sanitizeSlug(input: string): string {
  return input
    .toLowerCase()
    .normalize('NFKD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 90);
}

export function shortId(prefix: string): string {
  return `${prefix}-${crypto.randomUUID().slice(0, 8)}`;
}
