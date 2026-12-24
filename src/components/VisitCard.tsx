import Link from 'next/link';

import { hasHours } from '@/lib/hours';
import type { Branch } from '@/lib/types';

import { HoursList } from './HoursList';
import { ArrowRightIcon, PinIcon } from './icons';
import { OpenStatus } from './OpenStatus';

export function directionsUrl(businessName: string, branch: Branch): string {
  const place = [businessName, branch.address].filter(Boolean).join(', ');
  return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(place)}`;
}

/** Where the branch is and when it's open. */
export function VisitCard({
  businessName,
  branch,
  otherBranches,
}: {
  businessName: string;
  branch: Branch;
  otherBranches: number;
}) {
  return (
    <div className="rounded-3xl border border-rule bg-card p-6 sm:p-7">
      <p className="text-[12px] font-semibold uppercase tracking-[0.14em] text-ink-3">Visit</p>
      <h2 className="mt-2 font-display text-[24px] leading-tight text-ink">{branch.name}</h2>
      <OpenStatus hours={branch.hours} timeZone={branch.time_zone} className="mt-3 text-[15px]" />

      {branch.address && (
        <div className="mt-5 flex gap-3 text-[15px] leading-relaxed text-ink-2">
          <PinIcon className="mt-0.5 shrink-0 text-ink-3" width={18} height={18} />
          <div className="min-w-0">
            <p className="whitespace-pre-line">{branch.address}</p>
            <a
              href={directionsUrl(businessName, branch)}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-1 inline-flex items-center gap-1 font-medium text-accent underline-offset-4 hover:underline"
            >
              Get directions
            </a>
          </div>
        </div>
      )}

      {hasHours(branch.hours) && (
        <div className="mt-6 border-t border-rule pt-4">
          <h3 className="mb-1 text-[13px] font-semibold text-ink">Opening hours</h3>
          <HoursList hours={branch.hours} timeZone={branch.time_zone} />
        </div>
      )}

      {otherBranches > 0 && (
        <Link
          href="/"
          className="mt-6 flex items-center justify-between border-t border-rule pt-4 text-[15px] font-medium text-ink hover:text-accent"
        >
          {otherBranches === 1 ? 'Our other branch' : `Our ${otherBranches} other branches`}
          <ArrowRightIcon width={18} height={18} />
        </Link>
      )}
    </div>
  );
}
