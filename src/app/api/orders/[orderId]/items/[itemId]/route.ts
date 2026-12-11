import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getCustomerSession } from '@/lib/auth';

export async function PATCH(
  req: NextRequest,
  { params }: { params: Promise<{ orderId: string; itemId: string }> },
) {
  const session = await getCustomerSession();
  if (!session) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const { orderId, itemId } = await params;
  const parsedOrderId = parseInt(orderId, 10);
  const parsedItemId = parseInt(itemId, 10);

  if (Number.isNaN(parsedOrderId) || Number.isNaN(parsedItemId)) {
    return NextResponse.json({ error: 'Invalid ID' }, { status: 400 });
  }

  let body: { clientReview?: unknown; client_review?: unknown };
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: 'Invalid JSON body' }, { status: 400 });
  }

  const rawValue = body.clientReview ?? body.client_review;
  if (typeof rawValue !== 'string') {
    return NextResponse.json({ error: 'clientReview must be a string' }, { status: 400 });
  }

  const item = await prisma.orderItem.findFirst({
    where: {
      id: parsedItemId,
      order_id: parsedOrderId,
      order: {
        customer_id: session.customerId,
      },
    },
    select: { id: true },
  });

  if (!item) {
    return NextResponse.json({ error: 'Review item not found' }, { status: 404 });
  }

  const updated = await prisma.orderItem.update({
    where: { id: parsedItemId },
    data: { client_review: rawValue.trim() },
    select: {
      id: true,
      client_review: true,
    },
  });

  return NextResponse.json({
    id: updated.id,
    clientReview: updated.client_review || '',
  });
}
