'use server';

import { site } from '@/lib/data';
import type { Order } from '@/lib/types';
import { ApiRefusal, live, ZevposProblem } from '@/lib/zevpos';
import { storefront } from '@/storefront.config';

/*
 * Places a pickup or delivery order with ZevPOS. Runs on the server: the key that can
 * place orders never reaches the browser. ZevPOS prices it again, checks
 * stock and opening hours, and refuses in plain words when something's off.
 */

export interface PlaceInput {
  branchSlug: string;
  name: string;
  phone: string;
  fulfilment: 'pickup' | 'delivery';
  /** A delivery's area, one of the branch's: `dla_…`. */
  deliveryArea: string | null;
  /** The rest of a delivery's address, within its area. */
  address: string;
  /** ISO time, or null for as soon as it can be ready. */
  dueAt: string | null;
  note: string;
  lines: { variant: string; quantity: number; choices: string[] }[];
  /** The same for retries of one checkout, so it's never placed twice. */
  attempt: string;
  /** Left empty by people; filled in by bots. */
  website?: string;
}

export type PlaceResult =
  | { ok: true; order: { id: string; number: string } }
  | { ok: false; message: string; field?: 'name' | 'phone' | 'time' | 'basket' | 'area' | 'address' };

/** Codes whose messages are for developers, not customers. */
const TECHNICAL = new Set(['body_invalid', 'field_missing', 'field_invalid', 'field_too_long', 'idempotency_key_invalid', 'idempotency_key_reused']);

export async function placeOrder(input: PlaceInput): Promise<PlaceResult> {
  if (input.website) return { ok: false, message: 'Something went wrong. Try again.' };

  const name = input.name.trim().replace(/\s+/g, ' ');
  const phone = input.phone.trim();
  if (!name) return { ok: false, field: 'name', message: 'Add your name, so we know whose order it is.' };
  if (name.length > 80) return { ok: false, field: 'name', message: 'Keep your name to 80 characters.' };
  if (phone.replace(/\D/g, '').length < 7) {
    return { ok: false, field: 'phone', message: 'Add a phone number we can reach you on.' };
  }
  const address = input.address.trim().replace(/\s+/g, ' ');
  if (input.fulfilment === 'delivery') {
    if (!input.deliveryArea) return { ok: false, field: 'area', message: 'Choose your area.' };
    if (address.length < 5) {
      return { ok: false, field: 'address', message: 'Add your street and house or building, so the rider can find you.' };
    }
    if (address.length > 300) return { ok: false, field: 'address', message: 'Keep the address to 300 characters.' };
  }
  const lines = input.lines.filter((l) => Number.isInteger(l.quantity) && l.quantity > 0);
  if (!lines.length) return { ok: false, field: 'basket', message: 'Your basket is empty.' };

  let s;
  try {
    s = await site();
  } catch {
    return { ok: false, message: 'We couldn’t reach the shop just now. Try again in a moment.' };
  }
  const branch = s.branches.find((b) => b.slug === input.branchSlug)?.branch;
  if (!branch || !storefront.ordering || !branch.takes_orders) {
    return { ok: false, message: 'This branch isn’t taking orders online right now.' };
  }

  try {
    const order = await live<Order>('/v1/orders', {
      method: 'POST',
      idempotencyKey: `storefront-${input.attempt}`.slice(0, 100),
      body: {
        branch: branch.id,
        fulfilment: input.fulfilment,
        ...(input.fulfilment === 'delivery' ? { delivery_area: input.deliveryArea, address } : {}),
        ...(input.dueAt ? { due_at: input.dueAt } : {}),
        customer: { name, phone },
        ...(input.note.trim() ? { note: input.note.trim().slice(0, 500) } : {}),
        items: lines.map((l) => ({ variant: l.variant, quantity: l.quantity, choices: l.choices })),
      },
    });
    return { ok: true, order: { id: order.id, number: order.number } };
  } catch (err) {
    if (err instanceof ApiRefusal) {
      console.error(`[zevpos] order refused: ${err.code} ${err.param ?? ''} ${err.message}`);
      if (err.param?.startsWith('customer.phone')) {
        return { ok: false, field: 'phone', message: 'That phone number doesn’t look right. Try it with the country code, like +234 803 123 4567.' };
      }
      if (err.param?.startsWith('customer.name')) {
        return { ok: false, field: 'name', message: 'Check your name and try again.' };
      }
      if (err.param === 'delivery_area') {
        return { ok: false, field: 'area', message: 'We don’t deliver to that area any more. Choose another, or pick it up.' };
      }
      if (err.param === 'address') {
        return { ok: false, field: 'address', message: 'Check the address and try again.' };
      }
      if (err.param === 'due_at' && !TECHNICAL.has(err.code)) {
        return { ok: false, field: 'time', message: err.message };
      }
      if (!TECHNICAL.has(err.code) && err.status < 500) {
        // ZevPOS's refusals are written for customers: closed, sold out, too many.
        return { ok: false, field: err.param?.startsWith('items') ? 'basket' : undefined, message: err.message };
      }
      return { ok: false, message: 'Something in the order didn’t go through. Check it and try again.' };
    }
    if (err instanceof ZevposProblem) console.error(`[zevpos] ${err.kind}: ${err.message}`);
    return { ok: false, message: 'We couldn’t reach the shop just now. Try again in a moment.' };
  }
}
