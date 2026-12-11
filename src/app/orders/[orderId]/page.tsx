import { redirect } from 'next/navigation';
import { prisma } from '@/lib/prisma';
import { getCustomerSession } from '@/lib/auth';
import DashboardClient, {
  OrderDashboardData,
  DashboardListingSummary,
} from '@/components/DashboardClient';

export const dynamic = 'force-dynamic';

export default async function OrderDetailPage({
  params,
}: {
  params: Promise<{ orderId: string }>;
}) {
  const session = await getCustomerSession();
  if (!session) {
    redirect('/login');
  }

  const { orderId } = await params;
  const parsedOrderId = parseInt(orderId, 10);
  if (Number.isNaN(parsedOrderId)) {
    redirect('/');
  }

  const order = await prisma.order.findFirst({
    where: {
      id: parsedOrderId,
      customer_id: session.customerId,
    },
    select: {
      id: true,
      no_order: true,
      no_invoice: true,
      status: true,
      total_reviews: true,
      notes: true,
      created_at: true,
      customer: {
        select: {
          id: true,
          name: true,
          listings: {
            select: {
              id: true,
              business_name: true,
              gmaps_url: true,
              total_reviews: true,
              frequency: true,
              start_date: true,
              end_date: true,
              location: {
                select: { location: true, state: true },
              },
            },
            orderBy: { id: 'asc' },
          },
        },
      },
      items: {
        select: {
          id: true,
          listing_id: true,
          review: true,
          suggested_review: true,
          client_review: true,
          client: true,
          review_url: true,
          image: true,
          status: true,
          applied_at: true,
          listing: {
            select: { business_name: true },
          },
        },
        orderBy: { id: 'asc' },
      },
    },
  });

  if (!order) {
    redirect('/');
  }

  const counts = {
    total: order.items.length,
    pending: 0,
    assigned: 0,
    published: 0,
    cancelled: 0,
  };

  const byListing = new Map<
    number,
    { total: number; pending: number; assigned: number; published: number; cancelled: number }
  >();

  for (const item of order.items) {
    if (item.status === 0) counts.pending += 1;
    else if (item.status === 1) counts.assigned += 1;
    else if (item.status === 2) counts.published += 1;
    else if (item.status === 3) counts.cancelled += 1;

    if (item.listing_id) {
      const cur = byListing.get(item.listing_id) || {
        total: 0,
        pending: 0,
        assigned: 0,
        published: 0,
        cancelled: 0,
      };
      cur.total += 1;
      if (item.status === 0) cur.pending += 1;
      else if (item.status === 1) cur.assigned += 1;
      else if (item.status === 2) cur.published += 1;
      else if (item.status === 3) cur.cancelled += 1;
      byListing.set(item.listing_id, cur);
    }
  }

  const listings: DashboardListingSummary[] = (order.customer?.listings || []).map((l) => {
    const st = byListing.get(l.id) || {
      total: 0,
      pending: 0,
      assigned: 0,
      published: 0,
      cancelled: 0,
    };
    const locLabel = l.location ? `${l.location.location} (${l.location.state})` : '';
    return {
      id: l.id,
      businessName: l.business_name,
      gmapsUrl: l.gmaps_url || '',
      locationLabel: locLabel,
      frequency: l.frequency,
      totalReviewsTarget: l.total_reviews,
      startDate: l.start_date || '',
      endDate: l.end_date || '',
      totalItems: st.total,
      pending: st.pending,
      assigned: st.assigned,
      published: st.published,
      cancelled: st.cancelled,
    };
  });

  const data: OrderDashboardData = {
    orderId: order.id,
    noOrder: order.no_order || '',
    noInvoice: order.no_invoice || '',
    customerName: order.customer?.name || 'Client',
    orderStatus: order.status,
    totalReviewsTarget: order.total_reviews,
    notes: order.notes || '',
    createdAt: order.created_at.toISOString(),
    counts,
    listings,
    items: order.items.map((item) => ({
      id: item.id,
      listingId: item.listing_id,
      businessName: item.listing?.business_name || item.client || '',
      review: item.review,
      suggestedReview: item.suggested_review || '',
      clientReview: item.client_review || '',
      reviewUrl: item.review_url || '',
      image: item.image || '',
      status: item.status,
      appliedAt: item.applied_at || '',
    })),
  };

  return <DashboardClient data={data} />;
}
