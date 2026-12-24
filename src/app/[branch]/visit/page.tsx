import type { Metadata } from 'next';
import { notFound } from 'next/navigation';

import { SetupGuide } from '@/components/SetupGuide';
import { VisitCard } from '@/components/VisitCard';
import { site } from '@/lib/data';
import { attempt, ZevposProblem } from '@/lib/zevpos';
import { AppBar } from '@/components/store/AppBar';

/* Where the branch is and when it's open: the Visit tab. */

export const revalidate = 300;
export function generateStaticParams() {
  return [];
}

export async function generateMetadata({ params }: PageProps<'/[branch]/visit'>): Promise<Metadata> {
  const { branch } = await params;
  const s = await site().catch(() => null);
  const b = s?.branches.find((x) => x.slug === branch)?.branch;
  return b ? { title: `Hours and directions · ${b.name}` } : {};
}

export default async function VisitPage({ params }: PageProps<'/[branch]/visit'>) {
  const { branch: slug } = await params;
  const s = await attempt(site);
  if (s instanceof ZevposProblem) return <SetupGuide problem={s} />;
  const found = s.branches.find((b) => b.slug === slug);
  if (!found) notFound();
  return (
    <>
    <AppBar title="Visit us" />
    <main id="main-content" className="page max-w-xl! pt-3 lg:pt-12">
      <h1 className="hidden font-display text-[28px] font-extrabold tracking-[-0.025em] text-ink lg:block">Visit us</h1>
      <div className="lg:mt-6">
        <VisitCard businessName={s.business.name} branch={found.branch} otherBranches={s.branches.length - 1} />
      </div>
    </main>
    </>
  );
}
