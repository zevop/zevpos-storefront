import Link from 'next/link';

import { BrandMark } from '@/components/BrandMark';
import { EmptyState, primaryAction } from '@/components/EmptyState';
import { SiteFooter } from '@/components/SiteFooter';
import { site } from '@/lib/data';

/*
 * An address that isn't a page here, or a branch that isn't (any more).
 * Inside a branch, its own not-found keeps the store around it.
 */
export default async function NotFound() {
  const s = await site().catch(() => null);
  return (
    <div className="flex min-h-dvh flex-col">
      {s && (
        <header className="page flex items-center pt-[calc(var(--safe-top)+1.25rem)] lg:pt-8">
          <Link href="/" className="flex items-center gap-3 text-[16px] font-bold text-ink">
            <BrandMark business={s.business} size={40} />
            {s.business.name}
          </Link>
        </header>
      )}
      <main id="main-content" className="page grid flex-1 place-items-center py-16">
        <EmptyState
          art="lost"
          title="We can’t find that page"
          actions={
            <Link href="/" className={primaryAction}>
              {s && s.branches.length > 1 ? 'Choose a branch' : `See the ${s?.words.list.toLowerCase() ?? 'menu'}`}
            </Link>
          }
        >
          It may have moved, or it’s no longer here.
        </EmptyState>
      </main>
      {s && <SiteFooter businessName={s.business.name} />}
    </div>
  );
}
