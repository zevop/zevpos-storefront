import type { Metadata } from 'next';
import { notFound } from 'next/navigation';

import { BasketView } from '@/components/basket/BasketView';
import { SetupGuide } from '@/components/SetupGuide';
import { site } from '@/lib/data';
import { attempt, ZevposProblem } from '@/lib/zevpos';

export const revalidate = 300;
export function generateStaticParams() {
  return [];
}

export const metadata: Metadata = { title: 'Your basket', robots: { index: false } };

export default async function BasketPage({ params }: PageProps<'/[branch]/basket'>) {
  const { branch: slug } = await params;
  const s = await attempt(site);
  if (s instanceof ZevposProblem) return <SetupGuide problem={s} />;
  const found = s.branches.find((b) => b.slug === slug);
  if (!found) notFound();
  return <BasketView branch={found.branch} />;
}
