import { redirect } from 'next/navigation';
import { prisma } from '@/lib/prisma';
import { getCustomerSession } from '@/lib/auth';
import OrdersListClient, { CustomerOrderRow } from '@/components/OrdersListClient';

export const dynamic = 'force-dynamic';

export default async function HomePage() {
  const session = await getCustomerSession();
  if (!session) {
    redirect('/login');
  }

  const customer = await prisma.customer.findUnique({
    where: { id: session.customerId },
    select: {
      id: true,
      name: true,
      orders: {
        select: {
          id: true,
          no_order: true,
          no_invoice: true,
          status: true,
          total_reviews: true,
          notes: true,
          created_at: true,
          items: {
            select: {
              status: true,
            },
          },
        },
        orderBy: { id: 'desc' },
      },
    },
  });

  if (!customer) {
    redirect('/login');
  }

  const orders: CustomerOrderRow[] = customer.orders.map((o) => {
    const counts = {
      total: o.items.length,
      pending: 0,
      assigned: 0,
      published: 0,
      cancelled: 0,
    };
    for (const item of o.items) {
      if (item.status === 0) counts.pending += 1;
      else if (item.status === 1) counts.assigned += 1;
      else if (item.status === 2) counts.published += 1;
      else if (item.status === 3) counts.cancelled += 1;
    }
    return {
      id: o.id,
      noOrder: o.no_order || '',
      noInvoice: o.no_invoice || '',
      status: o.status,
      totalReviewsTarget: o.total_reviews,
      notes: o.notes || '',
      createdAt: o.created_at.toISOString(),
      counts,
    };
  });

  return <OrdersListClient customerName={customer.name} orders={orders} />;
}
