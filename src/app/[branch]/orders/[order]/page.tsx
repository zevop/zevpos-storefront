import type { Metadata } from 'next';
import { Suspense } from 'react';

import { OrderTracker } from '@/components/orders/OrderTracker';

export const metadata: Metadata = { title: 'Your order', robots: { index: false } };

export default async function OrderPage({ params }: PageProps<'/[branch]/orders/[order]'>) {
  const { order } = await params;
  return (
    <Suspense>
      <OrderTracker id={order} />
    </Suspense>
  );
}
