import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';

import { BrandMark } from '@/components/BrandMark';
import { ClockIcon, PinIcon } from '@/components/icons';
import { JsonLd } from '@/components/JsonLd';
import { OpenStatus } from '@/components/OpenStatus';
import { Picture } from '@/components/Picture';
import { SetupGuide } from '@/components/SetupGuide';
import { Store } from '@/components/store/Store';
import { directionsUrl } from '@/components/VisitCard';
import { branchMenu } from '@/lib/data';
import { placeSchema } from '@/lib/schema';
import { siteUrl } from '@/lib/site';
import { attempt, ZevposProblem } from '@/lib/zevpos';
import { storefront } from '@/storefront.config';
import { EmptyState, secondaryAction } from '@/components/EmptyState';

/*
 * A branch's store: /lekki-phase-1. The page to put behind the QR code on
 * the tables, the counter or the shop window.
 */

// Made on its first visit, then kept and refreshed (by webhook, or every five
// minutes), so no branch needs to be known when the site is built.
export const revalidate = 300;
export function generateStaticParams() {
  return [];
}

export async function generateMetadata({ params }: PageProps<'/[branch]'>): Promise<Metadata> {
  const { branch } = await params;
  const m = await branchMenu(branch).catch(() => null);
  if (!m) return {};
  const title = m.branches.length > 1 ? `${m.words.list} · ${m.branch.name}` : m.words.list;
  const where = [m.branch.address, m.branch.hours_summary].filter(Boolean).join('. ');
  return {
    title,
    description: `${m.words.list} and prices at ${m.business.name}, ${m.branch.name}.${where ? ` ${where}.` : ''}`,
    alternates: { canonical: `/${m.slug}` },
    openGraph: {
      title: `${m.business.name} · ${m.branch.name}`,
      ...(m.business.logo ? { images: [{ url: m.business.logo.sizes['640'] ?? m.business.logo.url }] } : {}),
    },
  };
}

const chip =
  'inline-flex h-9 shrink-0 items-center gap-2 rounded-full border border-rule bg-card px-3.5 text-[14px] font-medium text-ink transition-colors hover:border-ink-3';

export default async function BranchPage({ params }: PageProps<'/[branch]'>) {
  const { branch: slug } = await params;
  const m = await attempt(() => branchMenu(slug));
  if (m instanceof ZevposProblem) return <SetupGuide problem={m} />;
  if (!m) notFound();

  const { business, branch, branches, sections, words } = m;
  const others = branches.length - 1;
  const ordering = storefront.ordering && branch.takes_orders;

  return (
    <>
      <div className="page lg:pt-6">
        {/* The cover: the business's own picture, or a band in its colour. */}
        <div className="bleed relative h-[calc(8.5rem+var(--safe-top))] overflow-hidden sm:h-44 lg:mx-0! lg:h-52 lg:rounded-3xl lg:px-0!">
          {storefront.brand.cover ? (
            // eslint-disable-next-line @next/next/no-img-element -- a local picture, see storefront.config.ts
            <img src={storefront.brand.cover} alt="" className="absolute inset-0 h-full w-full object-cover" />
          ) : (
            <div aria-hidden="true" className="absolute inset-0 bg-[linear-gradient(135deg,var(--brand-deep,#2b2b2b),var(--brand,#555))]">
              {business.logo && !storefront.brand.logo && (
                <Picture
                  picture={business.logo}
                  alt=""
                  sizes="640px"
                  className="absolute -right-10 -top-16 size-80 rotate-[-8deg] bg-transparent! object-contain opacity-[0.09] mix-blend-luminosity lg:right-16 lg:size-[26rem]"
                />
              )}
            </div>
          )}
          <div
            aria-hidden="true"
            className="absolute inset-0 bg-[radial-gradient(rgba(255,255,255,0.14)_1px,transparent_1.3px)] bg-size-[18px_18px] [mask-image:linear-gradient(to_bottom,black,transparent)]"
          />
        </div>

        <header className="relative">
          <div className="-mt-10 flex flex-col gap-4 sm:-mt-12 lg:-mt-14 lg:flex-row lg:items-start lg:gap-6 lg:px-8">
            <BrandMark business={business} size={84} className="shadow-[0_6px_20px_-6px_rgba(0,0,0,0.3)] ring-4! ring-paper! lg:hidden" />
            <BrandMark business={business} size={112} className="hidden shadow-[0_6px_20px_-6px_rgba(0,0,0,0.3)] ring-4! ring-paper! lg:block" />
            <div className="min-w-0 lg:pt-[4.5rem]">
              <h1 className="font-display text-[27px] font-extrabold leading-[1.1] tracking-[-0.025em] text-ink sm:text-[34px] lg:text-[38px]">
                {business.name}
              </h1>
              <p className="mt-1 flex flex-wrap items-center gap-x-2 text-[15px] text-ink-2">
                <span>{branch.name}</span>
                {others > 0 && (
                  <>
                    <span aria-hidden="true" className="text-ink-3">·</span>
                    <Link href="/" className="font-semibold text-accent">
                      Change branch
                    </Link>
                  </>
                )}
              </p>
            </div>
          </div>

          <div className="no-scrollbar bleed mt-4 flex items-center gap-2 overflow-x-auto pb-1 lg:mx-0! lg:mt-4 lg:pl-[calc(2rem+112px+1.5rem)]! lg:pr-8!">
            <Link href={`/${m.slug}/visit`} className={chip}>
              {branch.hours ? (
                <OpenStatus hours={branch.hours} timeZone={branch.time_zone} className="text-[14px]" />
              ) : (
                <>
                  <ClockIcon width={16} height={16} className="text-ink-2" /> Hours
                </>
              )}
            </Link>
            {ordering && (
              <span className={`${chip} hover:border-rule`}>
                <span className="text-ink-2">Pickup</span> about {branch.prep_minutes} min
              </span>
            )}
            {branch.address && (
              <a href={directionsUrl(business.name, branch)} target="_blank" rel="noopener noreferrer" className={chip}>
                <PinIcon width={16} height={16} className="text-ink-2" />
                Directions
              </a>
            )}
          </div>
        </header>

        <div className="mt-4 lg:mt-8">
          {sections.length ? (
            <Store sections={sections} />
          ) : (
            <div id="main-content" className="py-14">
              <EmptyState
                art="menu"
                as="h2"
                title="Nothing here yet"
                actions={
                  <Link href={`/${m.slug}/visit`} className={secondaryAction}>
                    Opening hours and directions
                  </Link>
                }
              >
                Our {words.list.toLowerCase()} isn’t online yet. Come and see us.
              </EmptyState>
            </div>
          )}
        </div>
      </div>
      <JsonLd data={placeSchema(m, new URL(`/${m.slug}`, siteUrl()).toString())} />
    </>
  );
}
