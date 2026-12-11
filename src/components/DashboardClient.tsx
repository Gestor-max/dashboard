'use client';

import React, { useState, useMemo } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  LayoutDashboard,
  Building2,
  MessageSquareText,
  LogOut,
  ExternalLink,
  MapPin,
  Calendar,
  ArrowLeft,
  FileText,
} from 'lucide-react';

export interface DashboardReviewItem {
  id: number;
  listingId: number | null;
  businessName: string;
  review: string;
  reviewUrl: string;
  image: string;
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
  noOrder: string;
  noInvoice: string;
  customerName: string;
  orderStatus: number;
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
  listings: DashboardListingSummary[];
  items: DashboardReviewItem[];
}

const ORDER_STATUS_META: Record<number, { label: string; color: string; bg: string }> = {
  0: { label: 'Pending', color: '#b45309', bg: '#fef3c7' },
  1: { label: 'Active', color: '#1d4ed8', bg: '#dbeafe' },
  2: { label: 'Completed', color: '#047857', bg: '#d1fae5' },
  3: { label: 'Cancelled', color: '#b91c1c', bg: '#fee2e2' },
};

const ITEM_STATUS_META: Record<number, { label: string; color: string; bg: string }> = {
  0: { label: 'Pending', color: '#b45309', bg: '#fef3c7' },
  1: { label: 'Assigned', color: '#1d4ed8', bg: '#dbeafe' },
  2: { label: 'Published', color: '#047857', bg: '#d1fae5' },
  3: { label: 'Cancelled', color: '#b91c1c', bg: '#fee2e2' },
};

export default function DashboardClient({ data }: { data: OrderDashboardData }) {
  const router = useRouter();
  const [activeTab, setActiveTab] = useState<'overview' | 'listings' | 'reviews'>('overview');
  const [filterListingId, setFilterListingId] = useState<string>('all');
  const [filterStatus, setFilterStatus] = useState<string>('all');
  const [loggingOut, setLoggingOut] = useState(false);
  const [previewImage, setPreviewImage] = useState<string | null>(null);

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
            <div className="sidebar-brand-title">Order #{data.orderId}</div>
            <div className="sidebar-brand-sub">{data.customerName}</div>
          </div>

          <nav className="sidebar-nav">
            <Link href="/" className="sidebar-btn" style={{ textDecoration: 'none' }}>
              <ArrowLeft size={17} /> My Orders
            </Link>
            <button
              type="button"
              className={`sidebar-btn ${activeTab === 'overview' ? 'active' : ''}`}
              onClick={() => setActiveTab('overview')}
            >
              <LayoutDashboard size={17} /> Overview
            </button>
            <button
              type="button"
              className={`sidebar-btn ${activeTab === 'listings' ? 'active' : ''}`}
              onClick={() => setActiveTab('listings')}
            >
              <Building2 size={17} /> Listings ({data.listings.length})
            </button>
            <button
              type="button"
              className={`sidebar-btn ${activeTab === 'reviews' ? 'active' : ''}`}
              onClick={() => setActiveTab('reviews')}
            >
              <MessageSquareText size={17} /> Reviews ({data.counts.total})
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
            <LogOut size={17} /> {loggingOut ? 'Signing out...' : 'Sign out'}
          </button>
        </div>
      </aside>

      <main className="main-area">
        <div className="page-header">
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.65rem', flexWrap: 'wrap' }}>
              <h1 className="page-title">Order #{data.orderId}</h1>
              <span
                className="badge"
                style={{ background: orderStatusMeta.bg, color: orderStatusMeta.color }}
              >
                {orderStatusMeta.label}
              </span>
            </div>
            <p className="page-subtitle">
              Client: <strong>{data.customerName}</strong>
              {data.noOrder ? <> · Order No.: <strong>{data.noOrder}</strong></> : null}
              {data.noInvoice ? <> · Invoice No.: <strong>{data.noInvoice}</strong></> : null}
              {' · '}Order goal: <strong>{data.totalReviewsTarget}</strong> reviews · Published progress:{' '}
              <strong>{progressPct}%</strong>
            </p>
          </div>
        </div>

        {data.notes && (
          <div
            className="card"
            style={{
              marginBottom: '1.25rem',
              display: 'flex',
              alignItems: 'flex-start',
              gap: '0.6rem',
              background: '#f8fafc',
            }}
          >
            <FileText size={17} style={{ marginTop: '0.15rem', flexShrink: 0, color: '#475569' }} />
            <div style={{ fontSize: '0.9rem', color: '#334155', whiteSpace: 'pre-wrap' }}>
              <strong style={{ color: '#0f172a' }}>Notes:</strong> {data.notes}
            </div>
          </div>
        )}

        {/* Resumen general por status */}
        <div className="stats-grid">
          <div className="card">
            <div className="stat-label">Total Loaded</div>
            <div className="stat-value" style={{ color: '#0f172a' }}>{data.counts.total}</div>
          </div>
          <div className="card">
            <div className="stat-label">Pending</div>
            <div className="stat-value" style={{ color: '#b45309' }}>{data.counts.pending}</div>
          </div>
          <div className="card">
            <div className="stat-label">Assigned</div>
            <div className="stat-value" style={{ color: '#1d4ed8' }}>{data.counts.assigned}</div>
          </div>
          <div className="card">
            <div className="stat-label">Published</div>
            <div className="stat-value" style={{ color: '#047857' }}>{data.counts.published}</div>
          </div>
          <div className="card">
            <div className="stat-label">Cancelled</div>
            <div className="stat-value" style={{ color: '#b91c1c' }}>{data.counts.cancelled}</div>
          </div>
        </div>

        {/* Barra de progreso */}
        <div className="card" style={{ marginBottom: '1.5rem' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.84rem', marginBottom: '0.45rem' }}>
            <span style={{ fontWeight: 600 }}>Publishing progress</span>
            <span style={{ color: '#64748b' }}>
              {data.counts.published} of {data.counts.total} published ({progressPct}%)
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
                Listings ({data.listings.length})
              </h2>
            </div>

            {data.listings.length === 0 ? (
              <div className="card" style={{ color: '#64748b', textAlign: 'center', padding: '2rem' }}>
                No listings registered for this order.
              </div>
            ) : (
              <div className="table-wrap">
                <table>
                  <thead>
                    <tr>
                      <th>Business</th>
                      <th>Location</th>
                      <th>Frequency</th>
                      <th>Total</th>
                      <th>Pending</th>
                      <th>Assigned</th>
                      <th>Published</th>
                      <th>Cancelled</th>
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
                        <td>{l.frequency} / wk</td>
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
                            View reviews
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
                Reviews ({filteredItems.length})
              </h2>
              <div style={{ display: 'flex', gap: '0.6rem', flexWrap: 'wrap' }}>
                <select
                  className="select-input"
                  value={filterListingId}
                  onChange={(e) => setFilterListingId(e.target.value)}
                >
                  <option value="all">All listings</option>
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
                  <option value="all">All statuses</option>
                  <option value="0">Pending</option>
                  <option value="1">Assigned</option>
                  <option value="2">Published</option>
                  <option value="3">Cancelled</option>
                </select>
              </div>
            </div>

            {filteredItems.length === 0 ? (
              <div className="card" style={{ color: '#64748b', textAlign: 'center', padding: '2rem' }}>
                No reviews match the selected filters.
              </div>
            ) : (
              <div className="table-wrap">
                <table>
                  <thead>
                    <tr>
                      <th>#</th>
                      <th>Listing</th>
                      <th>Review</th>
                      <th>Status</th>
                      <th>Publish Date</th>
                      <th>Image</th>
                      <th>Review URL</th>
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
                          <td>
                            {item.image ? (
                              <img
                                src={item.image}
                                alt={`Reseña #${item.id}`}
                                onClick={() => setPreviewImage(item.image)}
                                style={{
                                  width: '48px',
                                  height: '48px',
                                  objectFit: 'cover',
                                  borderRadius: '0.35rem',
                                  border: '1px solid #cbd5e1',
                                  cursor: 'pointer',
                                  display: 'block',
                                }}
                              />
                            ) : (
                              <span style={{ color: '#94a3b8' }}>—</span>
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
                                View URL <ExternalLink size={12} />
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

      {previewImage && (
        <div
          onClick={() => setPreviewImage(null)}
          style={{
            position: 'fixed',
            inset: 0,
            background: 'rgba(15, 23, 42, 0.78)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            padding: '1.5rem',
            zIndex: 1000,
            cursor: 'pointer',
          }}
        >
          <img
            src={previewImage}
            alt="Preview"
            onClick={(e) => e.stopPropagation()}
            style={{
              maxWidth: '90vw',
              maxHeight: '88vh',
              borderRadius: '0.5rem',
              background: '#ffffff',
              boxShadow: '0 20px 50px rgba(0,0,0,0.4)',
              cursor: 'default',
            }}
          />
        </div>
      )}
    </div>
  );
}
