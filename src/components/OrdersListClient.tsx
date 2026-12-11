'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { ShoppingBag, LogOut, ArrowRight } from 'lucide-react';

export interface CustomerOrderRow {
  id: number;
  noOrder: string;
  noInvoice: string;
  status: number;
  totalReviewsTarget: number;
  notes: string;
  createdAt: string;
  counts: {
    total: number;
    pending: number;
    assigned: number;
    published: number;
    cancelled: number;
  };
}

const ORDER_STATUS_META: Record<number, { label: string; color: string; bg: string }> = {
  0: { label: 'Pending', color: '#b45309', bg: '#fef3c7' },
  1: { label: 'Active', color: '#1d4ed8', bg: '#dbeafe' },
  2: { label: 'Completed', color: '#047857', bg: '#d1fae5' },
  3: { label: 'Cancelled', color: '#b91c1c', bg: '#fee2e2' },
};

export default function OrdersListClient({
  customerName,
  orders,
}: {
  customerName: string;
  orders: CustomerOrderRow[];
}) {
  const router = useRouter();
  const [loggingOut, setLoggingOut] = useState(false);

  const handleLogout = async () => {
    setLoggingOut(true);
    try {
      await fetch('/api/logout', { method: 'POST' });
      router.push('/login');
      router.refresh();
    } finally {
      setLoggingOut(false);
    }
  };

  return (
    <div className="app-shell">
      <aside className="sidebar">
        <div>
          <div className="sidebar-brand">
            <div className="sidebar-brand-title">{customerName}</div>
            <div className="sidebar-brand-sub">Orders Portal</div>
          </div>

          <nav className="sidebar-nav">
            <Link href="/" className="sidebar-btn active" style={{ textDecoration: 'none' }}>
              <ShoppingBag size={17} /> My Orders ({orders.length})
            </Link>
          </nav>
        </div>

        <div className="sidebar-footer">
          <button
            type="button"
            className="sidebar-btn"
            onClick={handleLogout}
            disabled={loggingOut}
            style={{ color: '#cbd5e1' }}
          >
            <LogOut size={17} /> {loggingOut ? 'Signing out...' : 'Sign out'}
          </button>
        </div>
      </aside>

      <main className="main-area">
        <div className="page-header">
          <div>
            <h1 className="page-title">My Orders</h1>
            <p className="page-subtitle">
              Client: <strong>{customerName}</strong> · {orders.length} order(s) registered
            </p>
          </div>
        </div>

        {orders.length === 0 ? (
          <div className="card" style={{ textAlign: 'center', padding: '2.5rem', color: '#64748b' }}>
            No orders registered yet.
          </div>
        ) : (
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Order</th>
                  <th>Order No.</th>
                  <th>Invoice No.</th>
                  <th>Status</th>
                  <th>Total</th>
                  <th>Pending</th>
                  <th>Assigned</th>
                  <th>Published</th>
                  <th>Cancelled</th>
                  <th>Notes</th>
                  <th></th>
                </tr>
              </thead>
              <tbody>
                {orders.map((o) => {
                  const st = ORDER_STATUS_META[o.status] || ORDER_STATUS_META[0];
                  return (
                    <tr key={o.id}>
                      <td><strong>#{o.id}</strong></td>
                      <td>{o.noOrder || '—'}</td>
                      <td>{o.noInvoice || '—'}</td>
                      <td>
                        <span className="badge" style={{ background: st.bg, color: st.color }}>
                          {st.label}
                        </span>
                      </td>
                      <td><strong>{o.counts.total}</strong></td>
                      <td style={{ color: '#b45309', fontWeight: 600 }}>{o.counts.pending}</td>
                      <td style={{ color: '#1d4ed8', fontWeight: 600 }}>{o.counts.assigned}</td>
                      <td style={{ color: '#047857', fontWeight: 600 }}>{o.counts.published}</td>
                      <td style={{ color: '#b91c1c', fontWeight: 600 }}>{o.counts.cancelled}</td>
                      <td style={{ maxWidth: '260px', whiteSpace: 'pre-wrap', color: '#475569', fontSize: '0.85rem' }}>
                        {o.notes || '—'}
                      </td>
                      <td style={{ whiteSpace: 'nowrap' }}>
                        <Link href={`/orders/${o.id}`} style={{ textDecoration: 'none' }}>
                          <button
                            type="button"
                            className="btn-primary"
                            style={{ padding: '0.42rem 0.75rem', fontSize: '0.82rem', display: 'inline-flex', alignItems: 'center', gap: '0.35rem' }}
                          >
                            View details <ArrowRight size={14} />
                          </button>
                        </Link>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </main>
    </div>
  );
}
