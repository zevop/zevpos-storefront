import { redirect } from 'next/navigation';

import { BrandMark } from '@/components/BrandMark';
import { BranchFinder, type BranchEntry } from '@/components/branches/BranchFinder';
import { Picture } from '@/components/Picture';
import { SetupGuide } from '@/components/SetupGuide';
import { SiteFooter } from '@/components/SiteFooter';
import { site } from '@/lib/data';
import { attempt, ZevposProblem } from '@/lib/zevpos';
import { storefront } from '@/storefront.config';

/*
 * The front door. A business with one branch goes straight to its store;
 * one with several asks where the visitor is ordering from: the brand on
 * one side, the branches on the other (stacked on a phone).
 */

export const revalidate = 300;

export default async function Home() {
  const s = await attempt(site);
  if (s instanceof ZevposProblem) return <SetupGuide problem={s} />;
  const { business, branches, words } = s;
  if (branches.length === 1 && branches[0]) redirect(`/${branches[0].slug}`);

  const entries: BranchEntry[] = branches.map(({ slug, branch }) => ({
    slug,
    branch,
    ordering: storefront.ordering && branch.takes_orders,
  }));
  const ordering = entries.some((e) => e.ordering);
  const cities = new Set(branches.map((b) => b.branch.address?.split(',').pop()?.trim()).filter(Boolean));

  return (
    <div className="lg:grid lg:min-h-dvh lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)]">
      {/* The brand's side: stays in view on a wide screen while the list scrolls. */}
      <aside className="relative overflow-hidden text-white lg:sticky lg:top-0 lg:h-dvh">
        {storefront.brand.cover ? (
          <>
            {/* eslint-disable-next-line @next/next/no-img-element -- a local picture, see storefront.config.ts */}
            <img src={storefront.brand.cover} alt="" className="absolute inset-0 h-full w-full object-cover" />
            <div aria-hidden="true" className="absolute inset-0 bg-[linear-gradient(to_top,rgba(0,0,0,0.75),rgba(0,0,0,0.25))]" />
          </>
        ) : (
          <div
            aria-hidden="true"
            className="absolute inset-0 bg-[linear-gradient(160deg,var(--brand-deep),color-mix(in_srgb,var(--brand-deep)_72%,var(--brand)))]"
          >
            {business.logo && !storefront.brand.logo && (
              <Picture
                picture={business.logo}
                alt=""
                sizes="640px"
                className="absolute -right-16 -top-10 size-80 rotate-[-8deg] bg-transparent! object-contain opacity-[0.08] mix-blend-luminosity lg:-bottom-24 lg:-right-24 lg:top-auto lg:size-[34rem]"
              />
            )}
            <div className="absolute inset-0 bg-[radial-gradient(rgba(255,255,255,0.13)_1px,transparent_1.3px)] bg-size-[18px_18px] [mask-image:linear-gradient(to_bottom,black,transparent_85%)]" />
          </div>
        )}

        <div className="page relative flex flex-col pb-9 pt-[calc(var(--safe-top)+2rem)] lg:h-full lg:max-w-none! lg:px-14! lg:pb-14 lg:pt-12 xl:px-20!">
          <BrandMark business={business} size={56} className="shadow-[0_8px_24px_-8px_rgba(0,0,0,0.45)]" />
          <div className="mt-10 lg:mt-auto">
            <p className="text-[13px] font-semibold uppercase tracking-[0.12em] text-white/70">{business.name}</p>
            <h1 className="mt-3 max-w-[14ch] font-display text-[38px] font-extrabold leading-[1.02] tracking-[-0.035em] sm:text-[48px] lg:text-[clamp(3rem,4.6vw,4.5rem)]">
              {ordering ? 'Where are you ordering from?' : 'Which branch are you visiting?'}
            </h1>
            <p className="mt-4 max-w-[38ch] text-[16px] leading-relaxed text-white/80 lg:text-[17px]">
              Choose a branch to see its {words.list.toLowerCase()}, prices and opening hours
              {ordering ? ', and order ahead where it takes orders.' : '.'}
            </p>
            <p className="mt-6 flex flex-wrap gap-x-5 gap-y-1 text-[14px] font-medium text-white/70">
              <span>
                <span className="tabular font-bold text-white">{branches.length}</span> branches
              </span>
              {cities.size > 1 && (
                <span>
                  <span className="tabular font-bold text-white">{cities.size}</span> cities
                </span>
              )}
            </p>
          </div>
        </div>
      </aside>

      <div className="flex min-w-0 flex-col">
        <main id="main-content" className="page w-full flex-1 pt-6 lg:max-w-3xl! lg:px-12! lg:pt-14 xl:px-16!">
          {entries.length > 0 ? (
            <BranchFinder entries={entries} />
          ) : (
            <div className="rounded-3xl border border-dashed border-rule px-6 py-16 text-center">
              <p className="text-[19px] font-bold text-ink">Not online yet</p>
              <p className="mt-1 text-[15px] text-ink-2">Come and see us.</p>
            </div>
          )}
        </main>
        <SiteFooter businessName={business.name} />
      </div>
    </div>
  );
}
