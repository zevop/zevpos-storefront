import { StoreSkeleton } from '@/components/Skeletons';

/* While a branch's store loads: its shape, so nothing jumps. */
export default function Loading() {
  return <StoreSkeleton />;
}
