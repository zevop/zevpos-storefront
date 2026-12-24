import { revalidateTag } from 'next/cache';

import { tagsFor, verifyWebhook } from '@/lib/webhook';

/*
 * ZevPOS calls this the moment a price, a dish, stock or the branch's hours
 * change, and the pages showing them are refreshed. Add its address
 * (https://your-site/api/zevpos/webhook) in the dashboard under Developers →
 * Webhooks, and put the secret it shows in ZEVPOS_WEBHOOK_SECRET.
 */

export async function POST(request: Request) {
  const secret = process.env.ZEVPOS_WEBHOOK_SECRET?.trim();
  if (!secret) {
    return Response.json(
      { error: 'Set ZEVPOS_WEBHOOK_SECRET to take webhooks.' },
      { status: 503 },
    );
  }

  const body = await request.text();
  const verdict = await verifyWebhook(request.headers.get('zevpos-signature'), body, secret);
  if (!verdict.ok) {
    return Response.json({ error: verdict.reason }, { status: 401 });
  }

  const event = request.headers.get('zevpos-event') ?? '';
  const tags = tagsFor(event);
  // Gone at once, so the next visitor sees the change (a dish sold out
  // shouldn't wait for the cache to age).
  for (const tag of tags) revalidateTag(tag, { expire: 0 });

  return Response.json({ received: true, event, refreshed: tags });
}
