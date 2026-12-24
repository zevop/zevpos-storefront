import type { Metadata } from 'next';

import { OrdersList } from '@/components/orders/OrdersList';

export const metadata: Metadata = { title: 'Your orders', robots: { index: false } };

export default function OrdersPage() {
  return <OrdersList />;
}
