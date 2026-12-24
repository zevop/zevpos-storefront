'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useEffect, useMemo, useState, useTransition } from 'react';

import type { PlaceResult } from '@/app/[branch]/basket/actions';
import { placeOrder } from '@/app/[branch]/basket/actions';
import { money } from '@/lib/money';
import { canOrderNow, pickupSlots } from '@/lib/slots';
import type { Branch } from '@/lib/types';

import { MinusIcon, PinIcon, PlusIcon } from '../icons';
import { AppBar } from '../store/AppBar';
import { useStore } from '../store/StoreProvider';
import { Thumb } from '../store/Thumb';
import { useNow } from '../useNow';
import { useBasket } from './BasketProvider';
import { EmptyState, primaryAction } from '../EmptyState';
import { BasketSkeleton } from '../Skeletons';
import { HideTabBar } from '../store/Chrome';

/*
 * The basket and checkout on one page: what's in it, pickup or delivery
 * as the branch offers, when, and who it's for. Paid at the counter on
 * collection, or to the rider on delivery.
 */

const DETAILS_KEY = 'zevpos:customer';

/** "0803 123 4567" → "+2348031234567", using the store's dialling code. */
function normalisePhone(raw: string, dialCode: string): string {
  const t = raw.replace(/[^\d+]/g, '');
  if (t.startsWith('+')) return t;
  if (t.startsWith('00')) return `+${t.slice(2)}`;
  const code = dialCode.replace('+', '');
  if (t.startsWith(code) && t.length > code.length + 8) return `+${t}`;
  if (t.startsWith('0')) return `${dialCode}${t.slice(1)}`;
  return t;
}

const field =
  'block h-13 w-full rounded-2xl border bg-card px-4 placeholder:text-ink-3 focus:border-ink-3 focus:outline-none';

export function BasketView({ branch }: { branch: Branch }) {
  const store = useStore();
  const basket = useBasket();
  const router = useRouter();
  const now = useNow();
  const [pending, start] = useTransition();

  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [note, setNote] = useState('');
  const [when, setWhen] = useState<'now' | 'later'>('now');
  // What the branch offers; an API from before ZEVPO-159 means pickup.
  const pickup = branch.pickup === undefined ? { point: 'counter' as const } : branch.pickup;
  const areas = branch.delivery?.areas ?? [];
  const [chosen, setChosen] = useState<'pickup' | 'delivery'>(pickup ? 'pickup' : 'delivery');
  const fulfilment = !pickup ? 'delivery' : areas.length ? chosen : 'pickup';
  const [areaId, setAreaId] = useState('');
  const [address, setAddress] = useState('');
  const area = fulfilment === 'delivery' ? areas.find((a) => a.id === areaId) ?? null : null;
  const fee = area?.fee ?? 0;
  const [slot, setSlot] = useState('');
  const [result, setResult] = useState<Extract<PlaceResult, { ok: false }> | null>(null);
  const [attempt] = useState(() => crypto.randomUUID());

  // Filled in from last time, on this phone only.
  useEffect(() => {
    try {
      const saved = JSON.parse(localStorage.getItem(DETAILS_KEY) ?? 'null') as { name?: string; phone?: string } | null;
      // eslint-disable-next-line react-hooks/set-state-in-effect
      if (saved?.name) setName(saved.name);
      if (saved?.phone) setPhone(saved.phone);
    } catch {
      // Nothing saved.
    }
  }, []);

  const slots = useMemo(() => (now ? pickupSlots(branch, now) : []), [branch, now]);
  const asap = now ? canOrderNow(branch, now) : true;
  const mode = asap ? when : 'later';
  const chosenSlot = slot && slots.some((s) => s.iso === slot) ? slot : slots[0]?.iso ?? '';
  const closedForGood = !asap && slots.length === 0;

  if (!basket.ready) return <BasketSkeleton />;

  if (!basket.count) {
    return (
      <>
      <AppBar title="Your basket" back={`/${store.branchSlug}`} />
      <main id="main-content" className="page grid min-h-[70dvh] place-items-center py-16">
        <EmptyState
          art="bag"
          title="Your basket is empty"
          actions={
            <Link href={`/${store.branchSlug}`} className={primaryAction}>
              See the {store.words.list.toLowerCase()}
            </Link>
          }
        >
          Add something you like and it’ll wait here.
        </EmptyState>
      </main>
      </>
    );
  }

  const submit = () => {
    setResult(null);
    const normalised = normalisePhone(phone, store.dialCode);
    start(async () => {
      const r = await placeOrder({
        branchSlug: store.branchSlug,
        name,
        phone: normalised,
        fulfilment,
        deliveryArea: fulfilment === 'delivery' ? areaId || null : null,
        address: fulfilment === 'delivery' ? address : '',
        dueAt: mode === 'later' ? chosenSlot || null : null,
        note,
        lines: basket.lines.map((l) => ({ variant: l.variant, quantity: l.quantity, choices: l.choices.map((c) => c.id) })),
        attempt,
        website: (document.getElementById('website') as HTMLInputElement | null)?.value,
      });
      if (!r.ok) {
        setResult(r);
        const target = r.field === 'name' || r.field === 'phone' || r.field === 'area' || r.field === 'address' ? r.field : null;
        if (target) document.getElementById(target)?.focus();
        return;
      }
      try {
        localStorage.setItem(DETAILS_KEY, JSON.stringify({ name: name.trim(), phone }));
      } catch {
        // Not saved; they'll type it next time.
      }
      basket.remember({ id: r.order.id, number: r.order.number, placedAt: new Date().toISOString() });
      basket.clear();
      router.replace(`/${store.branchSlug}/orders/${r.order.id}?placed=1`);
    });
  };

  const err = (f: NonNullable<typeof result>['field']) => result?.field === f;

  return (
    <>
    <AppBar title="Your basket" back={`/${store.branchSlug}`} />
    <main id="main-content" className="page max-w-5xl! pt-3 lg:pt-10">
      <h1 className="hidden font-display text-[32px] font-extrabold tracking-[-0.025em] text-ink lg:block">Your basket</h1>

      <form
        onSubmit={(e) => {
          e.preventDefault();
          submit();
        }}
        className="lg:mt-8 lg:grid lg:grid-cols-[minmax(0,1fr)_24rem] lg:items-start lg:gap-12"
      >
        <div>
          <ul className="divide-y divide-rule rounded-3xl border border-rule bg-card px-4">
            {basket.lines.map((l) => (
              <li key={l.key} className="flex gap-3.5 py-4">
                <Link href={`/${store.branchSlug}/${l.slug}`} className="shrink-0">
                  <Thumb picture={l.picture} sizes="64px" className="size-16 rounded-xl object-cover" />
                </Link>
                <div className="min-w-0 flex-1">
                  <p className="text-[15px] font-semibold leading-snug text-ink">{l.name}</p>
                  {(l.variantName || l.choices.length > 0) && (
                    <p className="mt-0.5 text-[13px] leading-snug text-ink-3">
                      {[l.variantName, ...l.choices.map((c) => c.name)].filter(Boolean).join(' · ')}
                    </p>
                  )}
                  <div className="mt-2.5 flex items-center justify-between gap-3">
                    <span className="tabular text-[15px] font-semibold text-ink">{money(l.unitPrice * l.quantity, store.currency)}</span>
                    <div className="flex h-9 items-center rounded-xl border border-rule">
                      <button
                        type="button"
                        onClick={() => basket.setQuantity(l.key, l.quantity - 1)}
                        aria-label={l.quantity === 1 ? `Remove ${l.name}` : `One fewer ${l.name}`}
                        className="grid h-full w-9 place-items-center text-ink"
                      >
                        <MinusIcon width={16} height={16} />
                      </button>
                      <span className="tabular w-6 text-center text-[14px] font-semibold">{l.quantity}</span>
                      <button
                        type="button"
                        onClick={() => basket.setQuantity(l.key, l.quantity + 1)}
                        aria-label={`One more ${l.name}`}
                        className="grid h-full w-9 place-items-center text-ink"
                      >
                        <PlusIcon width={16} height={16} />
                      </button>
                    </div>
                  </div>
                </div>
              </li>
            ))}
          </ul>
          <Link href={`/${store.branchSlug}`} className="mt-3 inline-flex h-10 items-center gap-1.5 text-[15px] font-semibold text-accent">
            <PlusIcon width={16} height={16} /> Add more
          </Link>
          {err('basket') && <p className="mt-2 text-[14px] font-medium text-danger">{result?.message}</p>}

          {/* How: pickup or delivery, as the branch offers */}
          {pickup && areas.length > 0 && (
            <section aria-labelledby="how" className="mt-8">
              <h2 id="how" className="text-[17px] font-bold text-ink">How you get it</h2>
              <div role="radiogroup" aria-labelledby="how" className="mt-3 grid grid-cols-2 gap-2">
                {(
                  [
                    { key: 'pickup', title: 'Pickup', detail: 'Collect it yourself' },
                    {
                      key: 'delivery',
                      title: 'Delivery',
                      detail: (() => {
                        const fees = areas.map((a) => a.fee);
                        const low = Math.min(...fees);
                        const high = Math.max(...fees);
                        return low === high ? money(low, store.currency) : `From ${money(low, store.currency)}`;
                      })(),
                    },
                  ] as const
                ).map((o) => {
                  const on = fulfilment === o.key;
                  return (
                    <button
                      key={o.key}
                      type="button"
                      role="radio"
                      aria-checked={on}
                      onClick={() => setChosen(o.key)}
                      className={`rounded-2xl border px-4 py-3 text-left transition-colors ${on ? 'border-accent bg-[color-mix(in_srgb,var(--accent)_7%,var(--card))]' : 'border-rule bg-card'}`}
                    >
                      <span className="block text-[15px] font-semibold text-ink">{o.title}</span>
                      <span className="block text-[13px] text-ink-3">{o.detail}</span>
                    </button>
                  );
                })}
              </div>
            </section>
          )}

          {/* Where and when */}
          <section aria-labelledby="pickup" className="mt-8">
            <h2 id="pickup" className="text-[17px] font-bold text-ink">{fulfilment === 'delivery' ? 'Delivery' : 'Pickup'}</h2>
            {fulfilment === 'pickup' ? (
              <div className="mt-3 flex items-start gap-3 text-[14px] text-ink-2">
                <PinIcon width={18} height={18} className="mt-0.5 shrink-0 text-ink-3" />
                <p>
                  <span className="font-medium text-ink">{branch.name}</span>
                  {branch.address && <span className="block">{branch.address}</span>}
                  <span className="mt-1 block text-ink-3">
                    {pickup?.point === 'stand'
                      ? 'Collect it at the pickup stand with your order number.'
                      : 'Give your order number at the counter to collect it.'}
                  </span>
                </p>
              </div>
            ) : (
              <div className="mt-3 space-y-3">
                <div>
                  <label htmlFor="area" className="mb-1.5 block text-[14px] font-medium text-ink-2">Area</label>
                  <select
                    id="area"
                    value={areaId}
                    onChange={(e) => setAreaId(e.target.value)}
                    aria-invalid={err('area') || undefined}
                    aria-describedby={err('area') ? 'area-error' : undefined}
                    className={`${field} appearance-none bg-[url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='20' height='20' fill='none' stroke='%23776e66' stroke-width='1.75' stroke-linecap='round' viewBox='0 0 24 24'%3E%3Cpath d='m6 9.5 6 6 6-6'/%3E%3C/svg%3E")] bg-[position:right_1rem_center] bg-no-repeat pr-11 ${areaId ? 'text-ink' : 'text-ink-3'} ${err('area') ? 'border-danger' : 'border-rule'}`}
                  >
                    <option value="" disabled>
                      Choose your area
                    </option>
                    {areas.map((a) => (
                      <option key={a.id} value={a.id}>
                        {a.name} · {money(a.fee, store.currency)}
                      </option>
                    ))}
                  </select>
                  {err('area') && <p id="area-error" className="mt-1.5 text-[14px] font-medium text-danger">{result?.message}</p>}
                </div>
                <div>
                  <label htmlFor="address" className="mb-1.5 block text-[14px] font-medium text-ink-2">Address</label>
                  <textarea
                    id="address"
                    value={address}
                    onChange={(e) => setAddress(e.target.value)}
                    rows={2}
                    maxLength={300}
                    autoComplete="street-address"
                    placeholder={area ? `Street, house or building in ${area.name}` : 'Street, house or building'}
                    aria-invalid={err('address') || undefined}
                    aria-describedby={err('address') ? 'address-error' : 'address-help'}
                    className={`block w-full resize-none rounded-2xl border bg-card px-4 py-3 placeholder:text-ink-3 focus:border-ink-3 focus:outline-none ${err('address') ? 'border-danger' : 'border-rule'}`}
                  />
                  {err('address') ? (
                    <p id="address-error" className="mt-1.5 text-[14px] font-medium text-danger">{result?.message}</p>
                  ) : (
                    <p id="address-help" className="mt-1.5 text-[13px] text-ink-3">Anything that helps the rider find you: a landmark, a gate colour.</p>
                  )}
                </div>
              </div>
            )}
            <p id="when" className="mb-1.5 mt-4 text-[14px] font-medium text-ink-2">When</p>
            <div role="radiogroup" aria-labelledby="when" className="grid grid-cols-2 gap-2">
              {(
                [
                  { key: 'now', title: fulfilment === 'delivery' ? 'As soon as possible' : 'As soon as it’s ready', detail: asap ? `About ${branch.prep_minutes} min` : 'We’re closed now', off: !asap },
                  { key: 'later', title: 'Later', detail: 'Choose a time', off: slots.length === 0 },
                ] as const
              ).map((o) => {
                const on = mode === o.key;
                return (
                  <button
                    key={o.key}
                    type="button"
                    role="radio"
                    aria-checked={on}
                    disabled={o.off}
                    onClick={() => setWhen(o.key)}
                    className={`rounded-2xl border px-4 py-3 text-left transition-colors disabled:opacity-45 ${on ? 'border-accent bg-[color-mix(in_srgb,var(--accent)_7%,var(--card))]' : 'border-rule bg-card'}`}
                  >
                    <span className="block text-[15px] font-semibold text-ink">{o.title}</span>
                    <span className="block text-[13px] text-ink-3">{o.detail}</span>
                  </button>
                );
              })}
            </div>
            {mode === 'later' && slots.length > 0 && (
              <label className="mt-3 block">
                <span className="sr-only">{fulfilment === 'delivery' ? 'Delivery time' : 'Pickup time'}</span>
                <select
                  value={chosenSlot}
                  onChange={(e) => setSlot(e.target.value)}
                  className={`${field} appearance-none border-rule bg-[url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='20' height='20' fill='none' stroke='%23776e66' stroke-width='1.75' stroke-linecap='round' viewBox='0 0 24 24'%3E%3Cpath d='m6 9.5 6 6 6-6'/%3E%3C/svg%3E")] bg-[position:right_1rem_center] bg-no-repeat pr-11 ${err('time') ? 'border-danger' : ''}`}
                >
                  {slots.map((s) => (
                    <option key={s.iso} value={s.iso}>
                      {s.label}
                    </option>
                  ))}
                </select>
              </label>
            )}
            {closedForGood && <p className="mt-3 text-[14px] text-ink-2">We’re not taking orders for the next two days. Check our hours under Visit.</p>}
            {err('time') && <p className="mt-2 text-[14px] font-medium text-danger">{result?.message}</p>}
          </section>

          {/* Who */}
          <section aria-labelledby="details" className="mt-8">
            <h2 id="details" className="text-[17px] font-bold text-ink">Your details</h2>
            <div className="mt-3 space-y-3">
              <div>
                <label htmlFor="name" className="mb-1.5 block text-[14px] font-medium text-ink-2">Name</label>
                <input
                  id="name"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  autoComplete="name"
                  enterKeyHint="next"
                  maxLength={80}
                  className={`${field} ${err('name') ? 'border-danger' : 'border-rule'}`}
                  aria-invalid={err('name') || undefined}
                  aria-describedby={err('name') ? 'name-error' : undefined}
                />
                {err('name') && <p id="name-error" className="mt-1.5 text-[14px] font-medium text-danger">{result?.message}</p>}
              </div>
              <div>
                <label htmlFor="phone" className="mb-1.5 block text-[14px] font-medium text-ink-2">Phone</label>
                <input
                  id="phone"
                  type="tel"
                  inputMode="tel"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  autoComplete="tel"
                  enterKeyHint="next"
                  placeholder={`${store.dialCode} …`}
                  className={`${field} ${err('phone') ? 'border-danger' : 'border-rule'}`}
                  aria-invalid={err('phone') || undefined}
                  aria-describedby={err('phone') ? 'phone-error' : 'phone-help'}
                />
                {err('phone') ? (
                  <p id="phone-error" className="mt-1.5 text-[14px] font-medium text-danger">{result?.message}</p>
                ) : (
                  <p id="phone-help" className="mt-1.5 text-[13px] text-ink-3">So we can call if there’s a question about your order.</p>
                )}
              </div>
              <div>
                <label htmlFor="note" className="mb-1.5 block text-[14px] font-medium text-ink-2">
                  Note <span className="font-normal text-ink-3">(optional)</span>
                </label>
                <textarea
                  id="note"
                  value={note}
                  onChange={(e) => setNote(e.target.value)}
                  rows={2}
                  maxLength={500}
                  placeholder="Anything we should know?"
                  className="block w-full resize-none rounded-2xl border border-rule bg-card px-4 py-3 placeholder:text-ink-3 focus:border-ink-3 focus:outline-none"
                />
              </div>
              {/* For bots only: people never see it. */}
              <input id="website" name="website" tabIndex={-1} autoComplete="off" aria-hidden="true" className="absolute -left-[9999px] size-px opacity-0" />
            </div>
          </section>
        </div>

        {/* The total and the button: a panel on wide screens, the foot of the screen on phones. */}
        <aside className="mt-8 lg:sticky lg:top-24 lg:mt-0">
          <div className="rounded-3xl border border-rule bg-card p-5">
            <h2 className="text-[17px] font-bold text-ink">Summary</h2>
            <dl className="mt-3 space-y-2 text-[15px]">
              <div className="flex justify-between">
                <dt className="text-ink-2">
                  {basket.count} {basket.count === 1 ? store.words.one : store.words.many}
                </dt>
                <dd className="tabular font-semibold text-ink">{money(basket.subtotal, store.currency)}</dd>
              </div>
              {fulfilment === 'delivery' && (
                <div className="flex justify-between gap-3">
                  <dt className="min-w-0 truncate text-ink-2">{area ? `Delivery to ${area.name}` : 'Delivery'}</dt>
                  <dd className="tabular font-semibold text-ink">{area ? money(fee, store.currency) : 'Choose your area'}</dd>
                </div>
              )}
              <div className="flex justify-between">
                <dt className="text-ink-2">Payment</dt>
                <dd className="text-ink">{fulfilment === 'delivery' ? 'When it arrives' : 'When you collect'}</dd>
              </div>
            </dl>
            <p className="mt-4 border-t border-rule pt-4 text-[13px] leading-relaxed text-ink-3">
              {fulfilment === 'delivery'
                ? 'You pay the rider when it arrives. The shop confirms prices and any tax when it takes your order.'
                : 'You pay at the counter when you pick it up. The shop confirms prices and any tax when it takes your order.'}
            </p>
          </div>

          {result && !result.field && (
            <p role="alert" className="mt-4 rounded-2xl bg-paper-2 px-4 py-3 text-[14px] font-medium text-ink">
              {result.message}
            </p>
          )}

          <HideTabBar />
          <div className="fixed inset-x-0 bottom-0 z-40 border-t border-rule bg-paper/94 pb-[calc(var(--safe-bottom)+0.75rem)] pt-3 backdrop-blur-xl lg:static lg:mt-4 lg:border-0 lg:bg-transparent lg:p-0 lg:backdrop-blur-none">
            <div className="page lg:p-0!">
              <button
                type="submit"
                disabled={pending || closedForGood}
                className="flex h-14 w-full items-center justify-between gap-3 rounded-2xl bg-accent px-5 text-[16px] font-semibold text-on-accent transition-[opacity,transform] duration-150 active:scale-[0.98] disabled:opacity-60"
              >
                <span>{pending ? 'Placing your order…' : 'Place order'}</span>
                <span className="tabular">{money(basket.subtotal + fee, store.currency)}</span>
              </button>
            </div>
          </div>
        </aside>
      </form>
    </main>
    </>
  );
}
