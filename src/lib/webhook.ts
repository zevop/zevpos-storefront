/*
 * Checks that a webhook came from ZevPOS. The ZevPOS-Signature header is
 * `t=<unix seconds>,v1=<hex HMAC-SHA256 of "t.body">`, with a second v1 while
 * a rolled secret is still accepted. Written with Web Crypto so it runs the
 * same on Node, Cloudflare Workers and edge runtimes.
 */

/** How old a signed webhook may be, against replays. */
export const TOLERANCE_SECONDS = 300;

const encoder = new TextEncoder();

async function hmacHex(secret: string, message: string): Promise<string> {
  const key = await crypto.subtle.importKey(
    'raw',
    encoder.encode(secret),
    { name: 'HMAC', hash: 'SHA-256' },
    false,
    ['sign'],
  );
  const mac = await crypto.subtle.sign('HMAC', key, encoder.encode(message));
  return [...new Uint8Array(mac)].map((b) => b.toString(16).padStart(2, '0')).join('');
}

/** Compares without leaking, through timing, how much matched. */
function same(a: string, b: string): boolean {
  if (a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i++) diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return diff === 0;
}

export type Verdict = { ok: true } | { ok: false; reason: string };

export async function verifyWebhook(
  header: string | null,
  body: string,
  secret: string,
  now = Date.now(),
): Promise<Verdict> {
  if (!header) return { ok: false, reason: 'No ZevPOS-Signature header.' };
  let time = NaN;
  const signatures: string[] = [];
  for (const part of header.split(',')) {
    const [k, v] = part.trim().split('=', 2);
    if (k === 't') time = Number(v);
    if (k === 'v1' && v) signatures.push(v);
  }
  if (!Number.isFinite(time) || !signatures.length) {
    return { ok: false, reason: 'The signature header is malformed.' };
  }
  if (Math.abs(now / 1000 - time) > TOLERANCE_SECONDS) {
    return { ok: false, reason: 'The signature is too old.' };
  }
  const expected = await hmacHex(secret, `${time}.${body}`);
  return signatures.some((s) => same(s, expected))
    ? { ok: true }
    : { ok: false, reason: 'The signature does not match.' };
}

/** Which cached reads an event makes stale. */
export function tagsFor(event: string): string[] {
  const object = event.split('.')[0];
  switch (object) {
    case 'item':
    case 'category':
    case 'price':
    case 'choice':
    case 'tax':
    case 'stock':
      return ['zevpos:menu'];
    case 'branch':
      return ['zevpos:branches', 'zevpos:menu'];
    case 'business':
      return ['zevpos:business', 'zevpos:branches', 'zevpos:menu'];
    default:
      return [];
  }
}
