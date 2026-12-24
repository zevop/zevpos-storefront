import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { Suspense } from 'react';

import { SetupGuide } from '@/components/SetupGuide';
import { SearchView } from '@/components/store/SearchView';
import { branchMenu } from '@/lib/data';
import { attempt, ZevposProblem } from '@/lib/zevpos';

export const revalidate = 300;
export function generateStaticParams() {
  return [];
}

export const metadata: Metadata = { title: 'Search', robots: { index: false } };

export default async function SearchPage({ params }: PageProps<'/[branch]/search'>) {
  const { branch: slug } = await params;
  const m = await attempt(() => branchMenu(slug));
  if (m instanceof ZevposProblem) return <SetupGuide problem={m} />;
  if (!m) notFound();
  return (
    <Suspense>
      <SearchView sections={m.sections} />
    </Suspense>
  );
}
