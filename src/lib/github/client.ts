import { GitHubUserRaw } from '../../types/analysis.ts';

interface CacheEntry<T> {
  data: T;
  expiresAt: number;
}

const memoryCache = new Map<string, CacheEntry<unknown>>();
const CACHE_TTL_MS = 15 * 60 * 1000;

export function getCached<T>(key: string): T | null {
  const entry = memoryCache.get(key);
  if (!entry) return null;
  if (Date.now() > entry.expiresAt) {
    memoryCache.delete(key);
    return null;
  }
  return entry.data as T;
}

export function setCached<T>(key: string, data: T, ttlMs = CACHE_TTL_MS): void {
  memoryCache.set(key, {
    data,
    expiresAt: Date.now() + ttlMs,
  });
}

function getAuthHeaders(customToken?: string): HeadersInit {
  const headers: Record<string, string> = {
    Accept: 'application/vnd.github.v3+json',
  };
  const token = customToken?.trim();
  if (token && token.length > 0) {
    headers.Authorization = `Bearer ${token}`;
  }
  return headers;
}

export interface RawRepoItem {
  id: number;
  name: string;
  full_name: string;
  description: string | null;
  fork: boolean;
  archived: boolean;
  stargazers_count: number;
  forks_count: number;
  language: string | null;
  pushed_at: string;
  created_at: string;
  size: number;
  homepage: string | null;
  topics?: string[];
  license?: { spdx_id?: string; name?: string } | null;
  has_issues: boolean;
  default_branch: string;
}

export interface RepoDetailsRaw {
  readmeContent: string | null;
  languages: Record<string, number>;
  treeFiles: string[];
  recentCommits: { message: string; date: string }[];
}

export class GitHubApiError extends Error {
  status: number;
  resetTime?: string;
  isRateLimit: boolean;
  constructor(message: string, status: number, resetTime?: string, isRateLimit = false) {
    super(message);
    this.name = 'GitHubApiError';
    this.status = status;
    this.resetTime = resetTime;
    this.isRateLimit = isRateLimit;
  }
}

function canCache(token?: string): boolean {
  // Do not share anonymous cache entries with authenticated GitHub responses or keep token data in the cache.
  return !token?.trim();
}

function decodeReadme(content: string): string {
  return new TextDecoder().decode(Uint8Array.from(atob(content.replace(/\s/g, '')), (char) => char.charCodeAt(0)));
}

async function optionalResource<T>(promise: Promise<T>, empty: T, absent = [404]): Promise<T> {
  try {
    return await promise;
  } catch (error) {
    if (error instanceof GitHubApiError && absent.includes(error.status)) return empty;
    throw error;
  }
}

async function githubFetch<T>(endpoint: string, customToken?: string): Promise<T> {
  const url = `https://api.github.com${endpoint}`;
  const response = await fetch(url, {
    headers: getAuthHeaders(customToken),
    signal: AbortSignal.timeout(15_000),
  });

  const rateLimitRemaining = response.headers.get('x-ratelimit-remaining');
  const rateLimitReset = response.headers.get('x-ratelimit-reset');

  if (response.status === 404) {
    throw new GitHubApiError(`GitHub resource not found at ${endpoint}`, 404);
  }

  if (response.status === 403 || response.status === 429) {
    let resetStr = '';
    if (rateLimitReset) {
      const resetDate = new Date(parseInt(rateLimitReset, 10) * 1000);
      resetStr = resetDate.toLocaleTimeString();
    }
    const isRateLimit = rateLimitRemaining === '0' || response.status === 429;
    throw new GitHubApiError(
      isRateLimit
        ? `GitHub API rate limit reached. Resets around ${resetStr || 'soon'}. You can supply a free GitHub Personal Access Token (PAT) to get 5,000 requests/hr, or explore our demo profiles!`
        : `GitHub API request blocked or forbidden (HTTP ${response.status}).`,
      response.status,
      resetStr,
      isRateLimit
    );
  }

  if (!response.ok) {
    throw new GitHubApiError(
      response.status === 401 ? 'GitHub rejected this token. Remove or replace it and try again.' : `GitHub API returned HTTP ${response.status}. Try again shortly.`,
      response.status,
    );
  }

  return response.json() as Promise<T>;
}

export async function fetchUserProfile(username: string, token?: string): Promise<GitHubUserRaw> {
  const cacheKey = `user:${username.toLowerCase()}`;
  const useCache = canCache(token);
  const cached = useCache && getCached<GitHubUserRaw>(cacheKey);
  if (cached) return cached;

  const data = await githubFetch<GitHubUserRaw>(`/users/${encodeURIComponent(username)}`, token);
  if (useCache) setCached(cacheKey, data);
  return data;
}

export async function fetchUserRepos(username: string, token?: string): Promise<RawRepoItem[]> {
  const cacheKey = `repos:${username.toLowerCase()}`;
  const useCache = canCache(token);
  const cached = useCache && getCached<RawRepoItem[]>(cacheKey);
  if (cached) return cached;

  const data = await githubFetch<RawRepoItem[]>(
    `/users/${encodeURIComponent(username)}/repos?per_page=100&sort=pushed`,
    token
  );
  if (useCache) setCached(cacheKey, data);
  return data;
}

export async function fetchProfileReadme(
  username: string,
  token?: string
): Promise<{ exists: boolean; length: number; content: string }> {
  const cacheKey = `profile_readme:${username.toLowerCase()}`;
  const useCache = canCache(token);
  const cached = useCache && getCached<{ exists: boolean; length: number; content: string }>(cacheKey);
  if (cached) return cached;

  const account = encodeURIComponent(username);
  const readme = await optionalResource(githubFetch<{ content: string } | null>(`/repos/${account}/${account}/readme`, token), null);
  const content = readme?.content ? decodeReadme(readme.content) : '';
  const result = { exists: readme !== null, length: [...content].length, content };
  if (useCache) setCached(cacheKey, result);
  return result;
}

export async function fetchRepoDetails(
  owner: string,
  repo: string,
  defaultBranch = 'main',
  token?: string,
): Promise<RepoDetailsRaw> {
  const cacheKey = `repo_details:${owner.toLowerCase()}/${repo.toLowerCase()}:${defaultBranch}`;
  const useCache = canCache(token);
  const cached = useCache && getCached<RepoDetailsRaw>(cacheKey);
  if (cached) return cached;

  const path = `/repos/${encodeURIComponent(owner)}/${encodeURIComponent(repo)}`;
  const branch = encodeURIComponent(defaultBranch);
  const [readme, tree, commits] = await Promise.all([
    optionalResource(githubFetch<{ content: string } | null>(`${path}/readme`, token), null),
    optionalResource(githubFetch<{ tree: { path: string }[] } | null>(`${path}/git/trees/${branch}?recursive=1`, token), null, [404, 409]),
    optionalResource(githubFetch<{ commit: { message: string; committer: { date: string } | null } }[]>(`${path}/commits?per_page=10`, token), [], [404, 409]),
  ]);
  const result = {
    readmeContent: readme?.content ? decodeReadme(readme.content) : null,
    languages: {}, // The profile metrics use primary language and repository size as a rough estimate.
    treeFiles: tree?.tree.map((entry) => entry.path) ?? [],
    recentCommits: commits.map(({ commit }) => ({ message: commit.message, date: commit.committer?.date ?? '' })),
  };
  if (useCache) setCached(cacheKey, result);
  return result;
}

export async function fetchUserPublicEvents(
  username: string,
  token?: string,
): Promise<Array<{ type: string; created_at: string }>> {
  const cacheKey = `events:${username.toLowerCase()}`;
  const useCache = canCache(token);
  const cached = useCache && getCached<Array<{ type: string; created_at: string }>>(cacheKey);
  if (cached) return cached;

  const data = await githubFetch<Array<{ type: string; created_at: string }>>(
    `/users/${encodeURIComponent(username)}/events/public?per_page=30`,
    token,
  );
  if (useCache) setCached(cacheKey, data);
  return data;
}
