import { notFound } from 'next/navigation';

import { BasketProvider } from '@/components/basket/BasketProvider';
import { RememberBranch } from '@/components/branches/RememberBranch';
import { SetupGuide } from '@/components/SetupGuide';
import { SiteFooter } from '@/components/SiteFooter';
import { TabBar, TabBarProvider, TopBar } from '@/components/store/Chrome';
import { StoreProvider } from '@/components/store/StoreProvider';
import { site } from '@/lib/data';
import { fallbackPicture } from '@/lib/words';
import { attempt, ZevposProblem } from '@/lib/zevpos';
import { storefront } from '@/storefront.config';

/* Everything under /lekki-phase-1: the store's frame, and its basket. */
export default async function BranchLayout({ params, children }: LayoutProps<'/[branch]'>) {
  const { branch: slug } = await params;
  const s = await attempt(site);
  if (s instanceof ZevposProblem) return <SetupGuide problem={s} />;
  const found = s.branches.find((b) => b.slug === slug);
  if (!found) notFound();
  const { branch } = found;

  return (
    <StoreProvider
      value={{
        branchId: branch.id,
        branchSlug: slug,
        branchName: branch.name,
        businessName: s.business.name,
        currency: s.business.currency,
        words: s.words,
        ordering: storefront.ordering && branch.takes_orders,
        fallback: fallbackPicture(s.words, storefront.brand.fallbackPicture),
        dialCode: storefront.dialCode,
      }}
    >
      <BasketProvider branchId={branch.id}>
        <TabBarProvider>
        {s.branches.length > 1 && <RememberBranch slug={slug} />}
        <TopBar business={s.business} />
        <div className="pb-[calc(6rem+var(--safe-bottom))] lg:pb-0">
          {children}
          <SiteFooter businessName={s.business.name} />
        </div>
        <TabBar />
        </TabBarProvider>
      </BasketProvider>
    </StoreProvider>
  );
}
