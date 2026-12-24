'use client';

import { useEffect } from 'react';

import { LAST_BRANCH_KEY } from './BranchFinder';

/* Notes the branch being browsed, so the front door offers it first next time. */
export function RememberBranch({ slug }: { slug: string }) {
  useEffect(() => {
    try {
      localStorage.setItem(LAST_BRANCH_KEY, slug);
    } catch {
      // Storage blocked: nothing to remember.
    }
  }, [slug]);
  return null;
}
