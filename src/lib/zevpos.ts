import 'server-only';

import { connection } from 'next/server';


import type {
  ApiError,
  Branch,
  Business,
  Category,
  Item,
  ListPage,
} from './types';

/*
 * Every read of the ZevPOS API goes through here, on the server, so the key
 * never reaches a browser.
 *
 * Answers are cached and tagged. When ZevPOS sends a webhook (see
 * app/api/zevpos/webhook/route.ts) the tag for what changed is refreshed, so a
 * new price or a sold-out dish shows within seconds. Without webhooks the cache
 * still refreshes every few minutes.
 */

export const TAGS = {
  business: 'zevpos:business',
  branches: 'zevpos:branches',
  menu: 'zevpos:menu',
} as const;

/**
 * Seconds an answer is kept when no webhook says it changed. Pages use the
 * same number (export const revalidate = 300).
 */
export const REFRESH_SECONDS = 300;

export type ProblemKind = 'not_set_up' | 'key_refused' | 'unreachable' | 'api';

/** Why the menu couldn't be read. */
export class ZevposProblem extends Error {
  constructor(
    readonly kind: ProblemKind,
    message: string,
    readonly status?: number,
  ) {
    super(message);
    this.name = 'ZevposProblem';
  }
}

function settings() {
  // ZEVPOS_API_URL is only for trying the site against a ZevPOS of your own.
  const url = process.env.ZEVPOS_API_URL?.trim() || 'https://api.zevpos.net';
  const key = process.env.ZEVPOS_API_KEY?.trim();
  if (!key) {
    throw new ZevposProblem('not_set_up', 'Set ZEVPOS_API_KEY in .env.local.');
  }
  return { url: url.replace(/\/+$/, ''), key };
}

/** A read or write that's never cached: orders. */
export async function live<T>(
  path: string,
  init: { method?: 'GET' | 'POST'; body?: unknown; idempotencyKey?: string } = {},
): Promise<T> {
  const { url, key } = settings();
  let res: Response;
  try {
    res = await fetch(`${url}${path}`, {
      method: init.method ?? 'GET',
      cache: 'no-store',
      headers: {
        Authorization: `Bearer ${key}`,
        Accept: 'application/json',
        ...(init.body !== undefined ? { 'Content-Type': 'application/json' } : {}),
        ...(init.idempotencyKey ? { 'Idempotency-Key': init.idempotencyKey } : {}),
      },
      body: init.body !== undefined ? JSON.stringify(init.body) : undefined,
    });
  } catch {
    throw new ZevposProblem('unreachable', `Couldn't reach ${url}.`);
  }
  if (!res.ok) {
    const body = (await res.json().catch(() => null)) as ApiError | null;
    throw new ApiRefusal(res.status, body?.error?.code ?? 'unknown', body?.error?.message ?? `ZevPOS answered ${res.status}.`, body?.error?.param);
  }
  return (await res.json()) as T;
}

/** ZevPOS said no to a write, with its reason. */
export class ApiRefusal extends Error {
  constructor(
    readonly status: number,
    readonly code: string,
    message: string,
    readonly param?: string,
  ) {
    super(message);
    this.name = 'ApiRefusal';
  }
}

async function call<T>(path: string, tag: string): Promise<T> {
  const { url, key } = settings();
  let res: Response;
  try {
    res = await fetch(`${url}${path}`, {
      headers: { Authorization: `Bearer ${key}`, Accept: 'application/json' },
      next: { revalidate: REFRESH_SECONDS, tags: [tag] },
    });
  } catch {
    throw new ZevposProblem('unreachable', `Couldn't reach ${url}.`);
  }
  if (!res.ok) {
    const body = (await res.json().catch(() => null)) as ApiError | null;
    const message = body?.error?.message ?? `ZevPOS answered ${res.status}.`;
    const refused = res.status === 401 || res.status === 403;
    throw new ZevposProblem(refused ? 'key_refused' : 'api', message, res.status);
  }
  return (await res.json()) as T;
}

/** Reads every page of a list. */
async function all<T>(path: string, tag: string): Promise<T[]> {
  const out: T[] = [];
  let cursor: string | null = null;
  const join = path.includes('?') ? '&' : '?';
  do {
    const after: string = cursor ? `&cursor=${encodeURIComponent(cursor)}` : '';
    const page: ListPage<T> = await call<ListPage<T>>(
      `${path}${join}limit=100${after}`,
      tag,
    );
    out.push(...page.data);
    cursor = page.has_more ? page.next_cursor : null;
  } while (cursor);
  return out;
}

export function getBusiness(): Promise<Business> {
  return call<Business>('/v1/business', TAGS.business);
}

export function getBranches(): Promise<Branch[]> {
  return all<Branch>('/v1/branches', TAGS.branches);
}

export async function getCategories(): Promise<Category[]> {
  const list = await all<Category>('/v1/categories', TAGS.menu);
  return list.sort((a, b) => a.position - b.position);
}

/** Every listed item, priced at one branch. */
export function getItems(branchId: string): Promise<Item[]> {
  return all<Item>(`/v1/items?branch=${encodeURIComponent(branchId)}`, TAGS.menu);
}

/**
 * Whether a failed read should give way quietly. During `next build` the API
 * may not be set up or reachable yet (a Docker image, a first deploy), and the
 * build shouldn't fail for it: the page is rendered on its first visit
 * instead.
 */
export function buildingWithoutApi(err: unknown): boolean {
  return (
    process.env.NEXT_PHASE === 'phase-production-build' &&
    err instanceof ZevposProblem
  );
}

/**
 * Runs reads for a page. A problem the person setting the site up can fix
 * (no key yet, or in development any problem) comes back to show them how.
 * Anything else is thrown, so visitors get the error page and, once a page
 * has been shown, the last good copy keeps being served until ZevPOS answers.
 */
export async function attempt<T>(read: () => Promise<T>): Promise<T | ZevposProblem> {
  try {
    return await read();
  } catch (err) {
    if (buildingWithoutApi(err)) {
      // Leaves this page to request time instead of failing the build.
      await connection();
    }
    if (err instanceof ZevposProblem) {
      console.error(`[zevpos] ${err.kind}: ${err.message}`);
      if (err.kind === 'not_set_up' || process.env.NODE_ENV === 'development') {
        return err;
      }
    }
    throw err;
  }
}
