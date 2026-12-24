import type { Order } from '@/lib/types';
import { ApiRefusal, live } from '@/lib/zevpos';

/*
 * An order's progress, for its page to show and refresh. Only what the
 * customer needs comes back: never the phone number.
 */
export async function GET(_request: Request, { params }: RouteContext<'/api/orders/[id]'>) {
  const { id } = await params;
  if (!/^ord_[A-Za-z0-9]{6,40}$/.test(id)) {
    return Response.json({ error: 'No such order.' }, { status: 404 });
  }
  try {
    const o = await live<Order>(`/v1/orders/${id}`);
    return Response.json(
      {
        id: o.id,
        number: o.number,
        status: o.status,
        fulfilment: o.fulfilment,
        due_at: o.due_at,
        name: o.customer.name.split(' ')[0],
        note: o.note,
        currency: o.currency,
        // Each line at its menu price, as the basket showed it; tax is its own line.
        items: o.items.map((i) => ({
          id: i.id,
          name: i.name,
          quantity: i.quantity,
          choices: i.choices.map((c) => c.name),
          total: (i.unit_price + i.choices.reduce((n, c) => n + c.price, 0)) * i.quantity,
        })),
        subtotal: o.subtotal,
        tax: o.tax,
        delivery: o.delivery ? { area: o.delivery.area.name, fee: o.delivery.fee } : null,
        total: o.total,
        due: o.payment.due,
        created_at: o.created_at,
        cancel_reason: o.cancel_reason,
      },
      { headers: { 'Cache-Control': 'no-store' } },
    );
  } catch (err) {
    const status = err instanceof ApiRefusal && err.status === 404 ? 404 : 502;
    return Response.json({ error: status === 404 ? 'No such order.' : 'Couldn’t check the order.' }, { status });
  }
}
