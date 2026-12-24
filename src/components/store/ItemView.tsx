'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useMemo, useRef, useState } from 'react';

import { money } from '@/lib/money';
import type { Choice, Item, Picture, Variant } from '@/lib/types';

import { MAX_QUANTITY, useBasket } from '../basket/BasketProvider';
import { Gallery } from '../Gallery';
import { BackIcon, CheckIcon, MinusIcon, PlusIcon } from '../icons';
import { useStore } from './StoreProvider';
import { Thumb } from './Thumb';
import { HideTabBar } from './Chrome';

/*
 * An item: its pictures, and when the branch takes orders, its sizes and
 * choices to pick and a bar to add it to the basket. Otherwise the same
 * page reads as a price list.
 */

export interface ItemViewData {
  id: string;
  slug: string;
  name: string;
  summary: string | null;
  descriptionHtml: string | null;
  pictures: Picture[];
  sizeLabel: string;
  sizes: Variant[];
  choices: Choice[];
  soldOut: boolean;
  fields: Item['fields'];
  taxNote: string | null;
  category: { name: string; slug: string } | null;
}

/** "Choose 1", "Choose up to 3", "Choose any". */
function rule(c: Choice): string {
  const { min_select: min, max_select: max } = c;
  if (max === null) return min > 0 ? `Choose at least ${min}` : 'Choose any';
  if (min === max) return `Choose ${min}`;
  if (min === 0) return `Choose up to ${max}`;
  return `Choose ${min} to ${max}`;
}

function Option({
  selected,
  disabled,
  radio,
  onClick,
  label,
  detail,
  price,
}: {
  selected: boolean;
  disabled?: boolean;
  radio: boolean;
  onClick: () => void;
  label: string;
  detail?: string;
  price: string | null;
}) {
  return (
    <button
      type="button"
      role={radio ? 'radio' : 'checkbox'}
      aria-checked={selected}
      disabled={disabled}
      onClick={onClick}
      className={`flex min-h-14 w-full items-center gap-3.5 rounded-2xl border px-4 py-3 text-left transition-colors duration-150 disabled:opacity-45 ${selected ? 'border-accent bg-[color-mix(in_srgb,var(--accent)_7%,var(--card))]' : 'border-rule bg-card hover:border-ink-3'}`}
    >
      <span
        aria-hidden="true"
        className={`grid size-[22px] shrink-0 place-items-center border-2 transition-colors duration-150 ${radio ? 'rounded-full' : 'rounded-md'} ${selected ? 'border-accent bg-accent text-on-accent' : 'border-paper-3'}`}
      >
        {selected && (radio ? <span className="size-2 rounded-full bg-on-accent" /> : <CheckIcon width={14} height={14} />)}
      </span>
      <span className="min-w-0 flex-1">
        <span className="block text-[15px] font-medium text-ink">{label}</span>
        {detail && <span className="block text-[13px] text-ink-3">{detail}</span>}
      </span>
      {price && <span className="tabular shrink-0 text-[15px] text-ink-2">{price}</span>}
    </button>
  );
}

export function ItemView({ item }: { item: ItemViewData }) {
  const store = useStore();
  const basket = useBasket();
  const router = useRouter();
  const { currency, words } = store;
  const orderable = store.ordering && !item.soldOut;

  const firstAvailable = item.sizes.find((v) => v.available) ?? item.sizes[0];
  const [variantId, setVariantId] = useState(firstAvailable?.id ?? '');
  const [picked, setPicked] = useState<Record<string, string[]>>({});
  const [quantity, setQuantity] = useState(1);
  const [added, setAdded] = useState(false);
  const [nudge, setNudge] = useState<string | null>(null);
  const groupRefs = useRef<Record<string, HTMLElement | null>>({});

  const variant = item.sizes.find((v) => v.id === variantId) ?? firstAvailable;
  const chosen = item.choices.flatMap((c) =>
    (picked[c.id] ?? []).map((id) => c.options.find((o) => o.id === id)).filter((o): o is NonNullable<typeof o> => !!o),
  );
  const unit = (variant?.price ?? 0) + chosen.reduce((n, o) => n + o.price, 0);
  const missing = item.choices.find((c) => (picked[c.id]?.length ?? 0) < c.min_select);
  const sizesDiffer = new Set(item.sizes.map((v) => v.price)).size > 1;

  const toggle = (c: Choice, optionId: string) => {
    setNudge(null);
    setPicked((now) => {
      const list = now[c.id] ?? [];
      if (c.max_select === 1) return { ...now, [c.id]: list[0] === optionId && c.min_select === 0 ? [] : [optionId] };
      if (list.includes(optionId)) return { ...now, [c.id]: list.filter((x) => x !== optionId) };
      if (c.max_select !== null && list.length >= c.max_select) return now;
      return { ...now, [c.id]: [...list, optionId] };
    });
  };

  const add = () => {
    if (!variant || !orderable) return;
    if (missing) {
      setNudge(missing.id);
      groupRefs.current[missing.id]?.scrollIntoView({ behavior: 'smooth', block: 'center' });
      return;
    }
    basket.add({
      item: item.id,
      slug: item.slug,
      name: item.name,
      variant: variant.id,
      variantName: item.sizes.length > 1 ? (variant.name ?? variant.option_values.join(' · ')) : null,
      choices: chosen.map((o) => ({ id: o.id, name: o.name, price: o.price })),
      unitPrice: unit,
      quantity,
      picture: item.pictures[0] ?? null,
    });
    setAdded(true);
    setTimeout(() => {
      if (window.history.length > 1) router.back();
      else router.push(`/${store.branchSlug}`);
    }, 450);
  };

  const menuHref = `/${store.branchSlug}${item.category ? `#${item.category.slug}` : ''}`;
  const summaryLine = useMemo(() => {
    if (!variant?.price && variant?.price !== 0) return null;
    return money(variant.price, currency);
  }, [variant, currency]);

  return (
    <>
      <div className="page lg:grid lg:grid-cols-[minmax(0,1.05fr)_minmax(0,1fr)] lg:gap-14 lg:pt-10 xl:gap-20">
        {/* Pictures, edge to edge on a phone, with a way back over them. */}
        <div className="bleed-flush relative sm:mx-0! lg:sticky lg:top-24 lg:self-start">
          {item.pictures.length ? (
            <Gallery pictures={item.pictures} name={item.name} />
          ) : (
            <Thumb picture={null} alt="" sizes="100vw" className="aspect-[4/3] w-full object-cover sm:aspect-square sm:rounded-3xl" />
          )}
          <Link
            href={menuHref}
            onClick={(e) => {
              if (window.history.length > 1) {
                e.preventDefault();
                router.back();
              }
            }}
            aria-label={`Back to the ${words.list.toLowerCase()}`}
            className="absolute left-[var(--gutter-l)] top-[calc(var(--safe-top)+0.75rem)] grid size-10 place-items-center rounded-full bg-paper/90 text-ink shadow-[0_2px_10px_rgba(0,0,0,0.15)] backdrop-blur lg:hidden"
          >
            <BackIcon width={20} height={20} />
          </Link>
        </div>

        <article className="pt-5 lg:pt-0">
          {item.category && (
            <Link href={`/${store.branchSlug}#${item.category.slug}`} className="text-[13px] font-semibold text-accent">
              {item.category.name}
            </Link>
          )}
          <h1 className="mt-1.5 font-display text-[26px] font-extrabold leading-[1.15] tracking-[-0.025em] text-ink sm:text-[34px]">
            {item.name}
          </h1>
          <p className="mt-2 flex items-center gap-3">
            {summaryLine && (
              <span className={`tabular text-[20px] font-bold ${item.soldOut ? 'text-ink-3 line-through' : 'text-ink'}`}>
                {sizesDiffer && item.sizes.length > 1 && !store.ordering ? `from ${money(Math.min(...item.sizes.map((v) => v.price ?? 0)), currency)}` : summaryLine}
              </span>
            )}
            {item.soldOut && (
              <span className="rounded-full bg-paper-2 px-2.5 py-1 text-[13px] font-semibold text-ink-2">{words.soldOut}</span>
            )}
          </p>
          {item.summary && <p className="mt-3 text-[16px] leading-relaxed text-ink-2">{item.summary}</p>}

          {item.soldOut && (
            <p className="mt-5 rounded-2xl bg-paper-2 px-4 py-3 text-[15px] text-ink-2">
              {words.soldOut} at {store.branchName} right now. Check back soon.
            </p>
          )}

          {item.sizes.length > 1 && (
            <section aria-labelledby="sizes" className="mt-8">
              <div className="flex items-baseline justify-between gap-3">
                <h2 id="sizes" className="text-[17px] font-bold text-ink">{item.sizeLabel}</h2>
                {orderable && <span className="rounded-full bg-paper-2 px-2 py-0.5 text-[12px] font-semibold text-ink-2">Required</span>}
              </div>
              <div role={orderable ? 'radiogroup' : undefined} aria-labelledby="sizes" className="mt-3 space-y-2">
                {item.sizes.map((v) =>
                  orderable ? (
                    <Option
                      key={v.id}
                      radio
                      selected={v.id === variant?.id}
                      disabled={!v.available}
                      onClick={() => setVariantId(v.id)}
                      label={v.name ?? v.option_values.join(' · ')}
                      detail={v.available ? undefined : words.soldOut}
                      price={money(v.price ?? 0, currency)}
                    />
                  ) : (
                    <div key={v.id} className="flex items-center justify-between rounded-2xl border border-rule bg-card px-4 py-3.5 text-[15px]">
                      <span className={v.available ? 'text-ink' : 'text-ink-3'}>
                        {v.name ?? v.option_values.join(' · ')}
                        {!v.available && <span className="ml-2 text-[13px]">· {words.soldOut}</span>}
                      </span>
                      <span className="tabular font-medium text-ink">{money(v.price ?? 0, currency)}</span>
                    </div>
                  ),
                )}
              </div>
            </section>
          )}

          {item.choices.map((c) => {
            const list = picked[c.id] ?? [];
            const full = c.max_select !== null && c.max_select > 1 && list.length >= c.max_select;
            return (
              <section
                key={c.id}
                ref={(el) => {
                  groupRefs.current[c.id] = el;
                }}
                aria-labelledby={`c-${c.id}`}
                className="mt-8 scroll-mt-24"
              >
                <div className="flex items-baseline justify-between gap-3">
                  <div>
                    <h2 id={`c-${c.id}`} className="text-[17px] font-bold text-ink">{c.name}</h2>
                    <p className={`mt-0.5 text-[13px] ${nudge === c.id ? 'font-semibold text-accent' : 'text-ink-3'}`}>{rule(c)}</p>
                  </div>
                  {c.min_select > 0 && orderable && (
                    <span
                      className={`rounded-full px-2 py-0.5 text-[12px] font-semibold ${list.length >= c.min_select ? 'bg-paper-2 text-ink-2' : nudge === c.id ? 'bg-accent text-on-accent' : 'bg-paper-2 text-ink-2'}`}
                    >
                      {list.length >= c.min_select ? 'Done' : 'Required'}
                    </span>
                  )}
                </div>
                <div role={orderable && c.max_select === 1 ? 'radiogroup' : 'group'} aria-labelledby={`c-${c.id}`} className="mt-3 space-y-2">
                  {c.options.map((o) =>
                    orderable ? (
                      <Option
                        key={o.id}
                        radio={c.max_select === 1}
                        selected={list.includes(o.id)}
                        disabled={full && !list.includes(o.id)}
                        onClick={() => toggle(c, o.id)}
                        label={o.name}
                        price={o.price > 0 ? `+${money(o.price, currency)}` : null}
                      />
                    ) : (
                      <div key={o.id} className="flex items-center justify-between rounded-2xl border border-rule bg-card px-4 py-3 text-[15px]">
                        <span className="text-ink">{o.name}</span>
                        {o.price > 0 && <span className="tabular text-ink-2">+{money(o.price, currency)}</span>}
                      </div>
                    ),
                  )}
                </div>
              </section>
            );
          })}

          {item.descriptionHtml && (
            <section aria-labelledby="about" className="mt-9">
              <h2 id="about" className="text-[17px] font-bold text-ink">About</h2>
              <div className="prose-zev mt-2" dangerouslySetInnerHTML={{ __html: item.descriptionHtml }} />
            </section>
          )}

          {item.fields.length > 0 && (
            <dl className="mt-8 divide-y divide-rule rounded-2xl border border-rule bg-card text-[15px]">
              {item.fields.map((f) => (
                <div key={f.name} className="flex items-baseline justify-between gap-6 px-4 py-3">
                  <dt className="text-ink-2">{f.name}</dt>
                  <dd className="min-w-0 text-right font-medium text-ink">
                    {f.type === 'yes_no' ? (
                      f.value === 'yes' ? 'Yes' : 'No'
                    ) : f.type === 'link' ? (
                      <a href={f.value} target="_blank" rel="noopener noreferrer" className="break-all text-accent underline underline-offset-4">
                        {f.value.replace(/^https?:\/\/(www\.)?/, '').replace(/\/$/, '')}
                      </a>
                    ) : (
                      f.value
                    )}
                  </dd>
                </div>
              ))}
            </dl>
          )}

          {item.taxNote && <p className="mt-6 text-[13px] text-ink-3">{item.taxNote}</p>}

          {/* Wide screens: the add bar sits under the choices. */}
          {orderable && (
            <div className="mt-8 hidden items-center gap-3 lg:flex">
              <Stepper quantity={quantity} setQuantity={setQuantity} />
              <AddButton added={added} missing={missing?.name ?? null} total={money(unit * quantity, currency)} onClick={add} />
            </div>
          )}
        </article>
      </div>

      {/* Phones: the add bar holds on to the bottom of the screen. */}
      {orderable && <HideTabBar />}
      {orderable && (
        <div className="fixed inset-x-0 bottom-0 z-40 border-t border-rule bg-paper/94 pb-[calc(var(--safe-bottom)+0.75rem)] pt-3 backdrop-blur-xl lg:hidden">
          <div className="page flex items-center gap-3">
            <Stepper quantity={quantity} setQuantity={setQuantity} />
            <AddButton added={added} missing={missing?.name ?? null} total={money(unit * quantity, currency)} onClick={add} />
          </div>
        </div>
      )}
    </>
  );
}

function Stepper({ quantity, setQuantity }: { quantity: number; setQuantity: (n: number) => void }) {
  return (
    <div className="flex h-13 shrink-0 items-center rounded-2xl border border-rule bg-card">
      <button
        type="button"
        onClick={() => setQuantity(Math.max(1, quantity - 1))}
        disabled={quantity <= 1}
        aria-label="One fewer"
        className="grid h-full w-11 place-items-center text-ink disabled:text-ink-3"
      >
        <MinusIcon width={18} height={18} />
      </button>
      <span className="tabular w-7 text-center text-[16px] font-semibold text-ink" aria-live="polite">
        {quantity}
      </span>
      <button
        type="button"
        onClick={() => setQuantity(Math.min(MAX_QUANTITY, quantity + 1))}
        aria-label="One more"
        className="grid h-full w-11 place-items-center text-ink"
      >
        <PlusIcon width={18} height={18} />
      </button>
    </div>
  );
}

function AddButton({ added, missing, total, onClick }: { added: boolean; missing: string | null; total: string; onClick: () => void }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`flex h-13 min-w-0 flex-1 items-center justify-between gap-3 rounded-2xl px-5 text-[16px] font-semibold transition-[background-color,transform] duration-150 active:scale-[0.98] ${missing ? 'bg-ink/85 text-paper' : 'bg-accent text-on-accent'}`}
    >
      {added ? (
        <span className="mx-auto inline-flex items-center gap-2">
          <CheckIcon width={18} height={18} /> Added
        </span>
      ) : missing ? (
        <span className="mx-auto truncate">Choose {missing.toLowerCase()}</span>
      ) : (
        <>
          <span>Add to basket</span>
          <span className="tabular">{total}</span>
        </>
      )}
    </button>
  );
}
