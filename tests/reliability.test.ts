import assert from 'node:assert/strict';
import { fetchProfileReadme, fetchRepoDetails, fetchUserPublicEvents, GitHubApiError } from '../src/lib/github/client.ts';
import {
  clearScansFromDatabase, deleteScanFromDatabase, fetchScansFromDatabase, readRescueProgress,
  saveRescueProgress, saveScanToDatabase, updateScanNotesAndTags,
} from '../src/lib/databaseService.ts';
import type { StoredScan } from '../src/types/analysis.ts';

const originalFetch = globalThis.fetch;
const originalStorage = Object.getOwnPropertyDescriptor(globalThis, 'localStorage');
const data = new Map<string, string>();
Object.defineProperty(globalThis, 'localStorage', { configurable: true, value: {
  getItem: (key: string) => data.get(key) ?? null,
  setItem: (key: string, value: string) => data.set(key, value),
} });

try {
  let requestCount = 0;
  globalThis.fetch = async (input) => {
    requestCount++;
    const path = new URL(String(input)).pathname;
    if (path.includes('/missing/')) return new Response(null, { status: 404 });
    if (path.includes('/limited/')) return new Response(null, { status: 429 });
    if (path.endsWith('/readme')) return Response.json({ content: Buffer.from('# Café 🦊').toString('base64') });
    if (path.endsWith('/git/trees/release')) return Response.json({ tree: [{ path: 'tests' }, { path: '.gitignore' }] });
    if (path.endsWith('/commits')) return Response.json([{ commit: { message: 'Add project docs', committer: null } }]);
    throw new Error('Unexpected fixture request');
  };
  assert.equal((await fetchProfileReadme('cafe')).content, '# Café 🦊');
  await fetchProfileReadme('CAFE');
  assert.equal(requestCount, 1);
  await fetchProfileReadme('cafe', 'fixture-only');
  assert.equal(requestCount, 2);
  assert.equal((await fetchProfileReadme('missing')).exists, false);
  await assert.rejects(fetchProfileReadme('limited'), (error) => error instanceof GitHubApiError && error.isRateLimit);
  await assert.rejects(fetchUserPublicEvents('limited'), (error) => error instanceof GitHubApiError && error.isRateLimit);
  const details = await fetchRepoDetails('cafe', 'garden', 'release');
  assert.deepEqual(details.treeFiles, ['tests', '.gitignore']);
  assert.equal(details.recentCommits[0].message, 'Add project docs');
  assert.equal(details.readmeContent, '# Café 🦊');

  const scan = { id: 'scan1', username: 'Café', avatarUrl: '', score: 0, grade: 'Blank Canvas', scannedAt: '2026-01-01' } satisfies StoredScan;
  assert.equal(saveScanToDatabase(scan), true);
  assert.equal(fetchScansFromDatabase()[0].score, 0);
  assert.equal(updateScanNotesAndTags(scan.id, 'My local note', ['draft']), true);
  assert.equal(saveScanToDatabase({ ...scan, id: 'scan2', username: 'café', score: 80 }, true), true);
  assert.deepEqual(fetchScansFromDatabase().map(({ notes, tags, syncedToCloud }) => [notes, tags, syncedToCloud]), [['My local note', ['draft'], false]]);
  assert.equal(deleteScanFromDatabase('scan2'), true);
  assert.deepEqual(fetchScansFromDatabase(), []);
  saveScanToDatabase(scan);
  assert.equal(clearScansFromDatabase(), true);
  assert.deepEqual(fetchScansFromDatabase(), []);
  assert.equal(saveRescueProgress('Sample', ['first', 'first', 'second']), true);
  assert.deepEqual(readRescueProgress('sample'), ['first', 'second']);
  assert.deepEqual(readRescueProgress('someone-else'), []);
  assert.equal(requestCount, 8, 'Local storage operations must never call fetch');
  Object.defineProperty(globalThis, 'localStorage', { configurable: true, get() { throw new Error('Blocked'); } });
  assert.equal(saveScanToDatabase(scan), false);
  assert.deepEqual(fetchScansFromDatabase(), []);
  console.log('Reliability checks passed: UTF-8, rate limits, metadata, cache isolation, and local persistence.');
} finally {
  globalThis.fetch = originalFetch;
  if (originalStorage) Object.defineProperty(globalThis, 'localStorage', originalStorage);
  else Reflect.deleteProperty(globalThis, 'localStorage');
}
