import type { BattleRecord, StoredScan } from '../types/analysis.ts';

const SCANS_KEY = 'roast_rescue_scans_v2';
const BATTLES_KEY = 'roast_rescue_battles_v2';
const MAX_SCANS = 40;

function readList<T>(key: string): T[] {
  try {
    const data: unknown = JSON.parse(localStorage.getItem(key) ?? '[]');
    return Array.isArray(data) ? data : [];
  } catch {
    return [];
  }
}

function writeList<T>(key: string, items: T[]): boolean {
  try {
    localStorage.setItem(key, JSON.stringify(items));
    return true;
  } catch {
    return false;
  }
}

export function saveScanToDatabase(scan: StoredScan, replaceByUsername = false): boolean {
  const scans = fetchScansFromDatabase();
  const previous = replaceByUsername
    ? scans.find((item) => item.username.toLowerCase() === scan.username.toLowerCase())
    : undefined;
  return writeList(SCANS_KEY, [
    { ...scan, notes: scan.notes ?? previous?.notes, tags: previous?.tags ?? scan.tags, syncedToCloud: false },
    ...scans.filter((item) => item.id !== scan.id && item.id !== previous?.id),
  ].slice(0, MAX_SCANS));
}

export function fetchScansFromDatabase(): StoredScan[] {
  return readList<StoredScan>(SCANS_KEY)
    .filter((item) => typeof item?.id === 'string' && typeof item.username === 'string')
    .map((item) => ({ ...item, syncedToCloud: false }));
}

export function deleteScanFromDatabase(id: string): boolean {
  return writeList(SCANS_KEY, fetchScansFromDatabase().filter((item) => item.id !== id));
}

export function clearScansFromDatabase(): boolean {
  return writeList<StoredScan>(SCANS_KEY, []);
}

export function updateScanNotesAndTags(id: string, notes: string, tags: string[]): boolean {
  const scans = fetchScansFromDatabase();
  if (!scans.some((item) => item.id === id)) return false;
  return writeList(SCANS_KEY, scans.map((item) => item.id === id ? { ...item, notes, tags } : item));
}

export function saveBattleToDatabase(battle: BattleRecord): boolean {
  const battles = readList<BattleRecord>(BATTLES_KEY);
  return writeList(BATTLES_KEY, [battle, ...battles.filter((item) => item?.id !== battle.id)].slice(0, 20));
}

const progressKey = (username: string) => `roast_rescue_progress:${username.toLowerCase()}`;

export function readRescueProgress(username: string): string[] {
  return readList<string>(progressKey(username)).filter((item) => typeof item === 'string');
}

export function saveRescueProgress(username: string, completedIds: string[]): boolean {
  return writeList(progressKey(username), [...new Set(completedIds)]);
}
