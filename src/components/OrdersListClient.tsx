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
  0: { label: 'Pendiente', color: '#b45309', bg: '#fef3c7' },
  1: { label: 'Activa', color: '#1d4ed8', bg: '#dbeafe' },
  2: { label: 'Finalizada', color: '#047857', bg: '#d1fae5' },
  3: { label: 'Cancelada', color: '#b91c1c', bg: '#fee2e2' },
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
            <div className="sidebar-brand-sub">Portal de Órdenes</div>
          </div>

          <nav className="sidebar-nav">
            <Link href="/" className="sidebar-btn active" style={{ textDecoration: 'none' }}>
              <ShoppingBag size={17} /> Mis Órdenes ({orders.length})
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
            <LogOut size={17} /> {loggingOut ? 'Saliendo...' : 'Cerrar sesión'}
          </button>
        </div>
      </aside>

      <main className="main-area">
        <div className="page-header">
          <div>
            <h1 className="page-title">Mis Órdenes</h1>
            <p className="page-subtitle">
              Cliente: <strong>{customerName}</strong> · {orders.length} orden(es) registradas
            </p>
          </div>
        </div>

        {orders.length === 0 ? (
          <div className="card" style={{ textAlign: 'center', padding: '2.5rem', color: '#64748b' }}>
            No tienes órdenes registradas todavía.
          </div>
        ) : (
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Orden</th>
                  <th>No. Orden</th>
                  <th>No. Factura</th>
                  <th>Status</th>
                  <th>Total</th>
                  <th>Pendientes</th>
                  <th>Asignadas</th>
                  <th>Publicadas</th>
                  <th>Canceladas</th>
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
                      <td style={{ whiteSpace: 'nowrap' }}>
                        <Link href={`/orders/${o.id}`} style={{ textDecoration: 'none' }}>
                          <button
                            type="button"
                            className="btn-primary"
                            style={{ padding: '0.42rem 0.75rem', fontSize: '0.82rem', display: 'inline-flex', alignItems: 'center', gap: '0.35rem' }}
                          >
                            Ver detalle <ArrowRight size={14} />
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
