'use client';

import React, { useState, useMemo } from 'react';
import { useRouter } from 'next/navigation';
import {
  LayoutDashboard,
  Building2,
  MessageSquareText,
  LogOut,
  ExternalLink,
  MapPin,
  Calendar,
} from 'lucide-react';

export interface DashboardReviewItem {
  id: number;
  listingId: number | null;
  businessName: string;
  review: string;
  reviewUrl: string;
  status: number;
  appliedAt: string;
}

export interface DashboardListingSummary {
  id: number;
  businessName: string;
  gmapsUrl: string;
  locationLabel: string;
  frequency: number;
  totalReviewsTarget: number;
  startDate: string;
  endDate: string;
  totalItems: number;
  pending: number;
  assigned: number;
  published: number;
  cancelled: number;
}

export interface OrderDashboardData {
  orderId: number;
  customerName: string;
  orderStatus: number;
  totalReviewsTarget: number;
  createdAt: string;
  counts: {
    total: number;
    pending: number;
    assigned: number;
    published: number;
    cancelled: number;
  };
  listings: DashboardListingSummary[];
  items: DashboardReviewItem[];
}

const ORDER_STATUS_META: Record<number, { label: string; color: string; bg: string }> = {
  0: { label: 'Pendiente', color: '#b45309', bg: '#fef3c7' },
  1: { label: 'Activa', color: '#1d4ed8', bg: '#dbeafe' },
  2: { label: 'Finalizada', color: '#047857', bg: '#d1fae5' },
  3: { label: 'Cancelada', color: '#b91c1c', bg: '#fee2e2' },
};

const ITEM_STATUS_META: Record<number, { label: string; color: string; bg: string }> = {
  0: { label: 'Pendiente', color: '#b45309', bg: '#fef3c7' },
  1: { label: 'Asignada', color: '#1d4ed8', bg: '#dbeafe' },
  2: { label: 'Publicada', color: '#047857', bg: '#d1fae5' },
  3: { label: 'Cancelada', color: '#b91c1c', bg: '#fee2e2' },
};

export default function DashboardClient({ data }: { data: OrderDashboardData }) {
  const router = useRouter();
  const [activeTab, setActiveTab] = useState<'overview' | 'listings' | 'reviews'>('overview');
  const [filterListingId, setFilterListingId] = useState<string>('all');
  const [filterStatus, setFilterStatus] = useState<string>('all');
  const [loggingOut, setLoggingOut] = useState(false);

  const orderStatusMeta = ORDER_STATUS_META[data.orderStatus] || ORDER_STATUS_META[0];

  const filteredItems = useMemo(() => {
    return data.items.filter((item) => {
      if (filterListingId !== 'all' && String(item.listingId ?? '') !== filterListingId) {
        return false;
      }
      if (filterStatus !== 'all' && String(item.status) !== filterStatus) {
        return false;
      }
      return true;
    });
  }, [data.items, filterListingId, filterStatus]);

  const progressPct =
    data.counts.total > 0 ? Math.round((data.counts.published / data.counts.total) * 100) : 0;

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

  const openListingReviews = (listingId: number) => {
    setFilterListingId(String(listingId));
    setFilterStatus('all');
    setActiveTab('reviews');
  };

  return (
    <div className="app-shell">
      <aside className="sidebar">
        <div>
          <div className="sidebar-brand">
            <div className="sidebar-brand-title">Orden #{data.orderId}</div>
            <div className="sidebar-brand-sub">{data.customerName}</div>
          </div>

          <nav className="sidebar-nav">
            <button
              type="button"
              className={`sidebar-btn ${activeTab === 'overview' ? 'active' : ''}`}
              onClick={() => setActiveTab('overview')}
            >
              <LayoutDashboard size={17} /> Resumen
            </button>
            <button
              type="button"
              className={`sidebar-btn ${activeTab === 'listings' ? 'active' : ''}`}
              onClick={() => setActiveTab('listings')}
            >
              <Building2 size={17} /> Fichas ({data.listings.length})
            </button>
            <button
              type="button"
              className={`sidebar-btn ${activeTab === 'reviews' ? 'active' : ''}`}
              onClick={() => setActiveTab('reviews')}
            >
              <MessageSquareText size={17} /> Reseñas ({data.counts.total})
            </button>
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
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.65rem', flexWrap: 'wrap' }}>
              <h1 className="page-title">Orden #{data.orderId}</h1>
              <span
                className="badge"
                style={{ background: orderStatusMeta.bg, color: orderStatusMeta.color }}
              >
                {orderStatusMeta.label}
              </span>
            </div>
            <p className="page-subtitle">
              Cliente: <strong>{data.customerName}</strong> · Meta de orden:{' '}
              <strong>{data.totalReviewsTarget}</strong> reseñas · Avance publicado:{' '}
              <strong>{progressPct}%</strong>
            </p>
          </div>
        </div>

        {/* Resumen general por status */}
        <div className="stats-grid">
          <div className="card">
            <div className="stat-label">Total Cargadas</div>
            <div className="stat-value" style={{ color: '#0f172a' }}>{data.counts.total}</div>
          </div>
          <div className="card">
            <div className="stat-label">Pendientes</div>
            <div className="stat-value" style={{ color: '#b45309' }}>{data.counts.pending}</div>
          </div>
          <div className="card">
            <div className="stat-label">Asignadas</div>
            <div className="stat-value" style={{ color: '#1d4ed8' }}>{data.counts.assigned}</div>
          </div>
          <div className="card">
            <div className="stat-label">Publicadas</div>
            <div className="stat-value" style={{ color: '#047857' }}>{data.counts.published}</div>
          </div>
          <div className="card">
            <div className="stat-label">Canceladas</div>
            <div className="stat-value" style={{ color: '#b91c1c' }}>{data.counts.cancelled}</div>
          </div>
        </div>

        {/* Barra de progreso */}
        <div className="card" style={{ marginBottom: '1.5rem' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.84rem', marginBottom: '0.45rem' }}>
            <span style={{ fontWeight: 600 }}>Progreso de publicación</span>
            <span style={{ color: '#64748b' }}>
              {data.counts.published} de {data.counts.total} publicadas ({progressPct}%)
            </span>
          </div>
          <div style={{ width: '100%', height: '8px', background: '#e2e8f0', borderRadius: '9999px', overflow: 'hidden' }}>
            <div
              style={{
                width: `${progressPct}%`,
                height: '100%',
                background: '#2563eb',
                transition: 'width 0.25s ease',
              }}
            />
          </div>
        </div>

        {/* Sección Fichas */}
        {(activeTab === 'overview' || activeTab === 'listings') && (
          <section style={{ marginBottom: '1.75rem' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.75rem' }}>
              <h2 style={{ margin: 0, fontSize: '1.1rem', fontWeight: 700 }}>
                Fichas ({data.listings.length})
              </h2>
            </div>

            {data.listings.length === 0 ? (
              <div className="card" style={{ color: '#64748b', textAlign: 'center', padding: '2rem' }}>
                No hay fichas registradas para esta orden.
              </div>
            ) : (
              <div className="table-wrap">
                <table>
                  <thead>
                    <tr>
                      <th>Negocio</th>
                      <th>Ubicación</th>
                      <th>Frecuencia</th>
                      <th>Total</th>
                      <th>Pendientes</th>
                      <th>Asignadas</th>
                      <th>Publicadas</th>
                      <th>Canceladas</th>
                      <th>URL</th>
                      <th></th>
                    </tr>
                  </thead>
                  <tbody>
                    {data.listings.map((l) => (
                      <tr key={l.id}>
                        <td>
                          <strong>{l.businessName}</strong>
                        </td>
                        <td style={{ color: '#64748b' }}>
                          {l.locationLabel ? (
                            <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.25rem' }}>
                              <MapPin size={13} /> {l.locationLabel}
                            </span>
                          ) : (
                            '—'
                          )}
                        </td>
                        <td>{l.frequency} / sem</td>
                        <td><strong>{l.totalItems}</strong></td>
                        <td style={{ color: '#b45309', fontWeight: 600 }}>{l.pending}</td>
                        <td style={{ color: '#1d4ed8', fontWeight: 600 }}>{l.assigned}</td>
                        <td style={{ color: '#047857', fontWeight: 600 }}>{l.published}</td>
                        <td style={{ color: '#b91c1c', fontWeight: 600 }}>{l.cancelled}</td>
                        <td>
                          {l.gmapsUrl ? (
                            <a
                              href={l.gmapsUrl}
                              target="_blank"
                              rel="noreferrer"
                              style={{ display: 'inline-flex', alignItems: 'center', gap: '0.25rem' }}
                            >
                              Maps <ExternalLink size={12} />
                            </a>
                          ) : (
                            '—'
                          )}
                        </td>
                        <td>
                          <button
                            type="button"
                            className="btn-outline"
                            onClick={() => openListingReviews(l.id)}
                          >
                            Ver reseñas
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </section>
        )}

        {/* Sección Reseñas */}
        {(activeTab === 'overview' || activeTab === 'reviews') && (
          <section>
            <div
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                gap: '0.75rem',
                flexWrap: 'wrap',
                marginBottom: '0.75rem',
              }}
            >
              <h2 style={{ margin: 0, fontSize: '1.1rem', fontWeight: 700 }}>
                Reseñas ({filteredItems.length})
              </h2>
              <div style={{ display: 'flex', gap: '0.6rem', flexWrap: 'wrap' }}>
                <select
                  className="select-input"
                  value={filterListingId}
                  onChange={(e) => setFilterListingId(e.target.value)}
                >
                  <option value="all">Todas las fichas</option>
                  {data.listings.map((l) => (
                    <option key={l.id} value={String(l.id)}>
                      {l.businessName}
                    </option>
                  ))}
                </select>
                <select
                  className="select-input"
                  value={filterStatus}
                  onChange={(e) => setFilterStatus(e.target.value)}
                >
                  <option value="all">Todos los status</option>
                  <option value="0">Pendiente</option>
                  <option value="1">Asignada</option>
                  <option value="2">Publicada</option>
                  <option value="3">Cancelada</option>
                </select>
              </div>
            </div>

            {filteredItems.length === 0 ? (
              <div className="card" style={{ color: '#64748b', textAlign: 'center', padding: '2rem' }}>
                No hay reseñas que coincidan con el filtro seleccionado.
              </div>
            ) : (
              <div className="table-wrap">
                <table>
                  <thead>
                    <tr>
                      <th>#</th>
                      <th>Ficha</th>
                      <th>Reseña</th>
                      <th>Status</th>
                      <th>Fecha Publicación</th>
                      <th>URL Reseña</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredItems.map((item) => {
                      const st = ITEM_STATUS_META[item.status] || ITEM_STATUS_META[0];
                      return (
                        <tr key={item.id}>
                          <td style={{ color: '#64748b', whiteSpace: 'nowrap' }}>#{item.id}</td>
                          <td style={{ fontWeight: 600, whiteSpace: 'nowrap' }}>
                            {item.businessName || '—'}
                          </td>
                          <td style={{ maxWidth: '460px', whiteSpace: 'pre-wrap' }}>{item.review}</td>
                          <td>
                            <span
                              className="badge"
                              style={{ background: st.bg, color: st.color }}
                            >
                              {st.label}
                            </span>
                          </td>
                          <td style={{ whiteSpace: 'nowrap', color: '#475569' }}>
                            {item.appliedAt ? (
                              <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.3rem' }}>
                                <Calendar size={13} /> {item.appliedAt}
                              </span>
                            ) : (
                              '—'
                            )}
                          </td>
                          <td style={{ whiteSpace: 'nowrap' }}>
                            {item.reviewUrl ? (
                              <a
                                href={item.reviewUrl}
                                target="_blank"
                                rel="noreferrer"
                                style={{ display: 'inline-flex', alignItems: 'center', gap: '0.25rem', fontWeight: 500 }}
                              >
                                Ver URL <ExternalLink size={12} />
                              </a>
                            ) : (
                              '—'
                            )}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}
          </section>
        )}
      </main>
    </div>
  );
}
