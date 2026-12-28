import React, { useState } from 'react';
import {
  Bike,
  Check,
  CheckCircle2,
  ChefHat,
  Clock,
  History,
  Printer,
  ShieldCheck,
  X,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { Order, OrderStatus } from '../types';
import { ThermalReceiptModal } from '../components/ThermalReceiptModal';

const REJECT_REASONS = [
  'Item temporarily out of stock',
  'Kitchen overloaded during peak hour',
  'Delivery area outside coverage radius',
  'Duplicate or unconfirmed order',
];

/**
 * Kitchen Operations Portal (Strictly for STAFF role only).
 * - Displays ONLY payment-authorized customer orders (Stripe/JazzCash/EasyPaisa PAID or confirmed COD).
 * - Does NOT display the customer/manager menu catalog or financial reports.
 * - Kitchen staff exclusively accept/reject incoming orders, prepare meals, and dispatch riders.
 */
export const KitchenPortalPage: React.FC = () => {
  const {
    orders,
    riders,
    acceptOrder,
    rejectOrder,
    updateOrderStatus,
    assignRider,
  } = useApp();

  const [tab, setTab] = useState<'board' | 'history'>('board');
  const [rejectReasons, setRejectReasons] = useState<Record<number, string>>({});
  const [receiptOrder, setReceiptOrder] = useState<Order | null>(null);

  // Only show orders whose payment is authorized (PAID via Stripe/JazzCash/EasyPaisa or confirmed Cash on Delivery)
  const authorizedOrders = orders.filter(
    (o) => o.paymentStatus === 'PAID' || o.paymentMethod === 'CASH',
  );

  const pendingOrders = authorizedOrders.filter((o) => o.status === 'PENDING');
  const activeKitchenCount = authorizedOrders.filter((o) =>
    ['ACCEPTED', 'PREPARING', 'READY', 'OUT_FOR_DELIVERY'].includes(o.status),
  ).length;
  const completedCount = authorizedOrders.filter((o) => o.status === 'COMPLETED').length;
  const availableRiders = riders.filter((r) => r.isAvailable).length;

  const kitchenCols: { status: OrderStatus; title: string; bg: string; fg: string }[] = [
    { status: 'ACCEPTED', title: 'Accepted', bg: '#fbd116', fg: '#111827' },
    { status: 'PREPARING', title: 'Preparing', bg: '#f15b25', fg: '#ffffff' },
    { status: 'READY', title: 'Ready / Dispatch', bg: '#2563eb', fg: '#ffffff' },
    { status: 'OUT_FOR_DELIVERY', title: 'Out for Delivery', bg: '#7c3aed', fg: '#ffffff' },
    { status: 'COMPLETED', title: 'Completed', bg: '#15803d', fg: '#ffffff' },
  ];

  const timeAgo = (iso: string) => {
    const mins = Math.max(1, Math.round((Date.now() - new Date(iso).getTime()) / 60000));
    return mins < 60 ? `${mins}m ago` : `${Math.floor(mins / 60)}h ago`;
  };

  return (
    <div className="container-fluid px-3 px-xl-4 py-4">
      {/* Header & View Toggle */}
      <div className="d-flex flex-wrap justify-content-between align-items-center gap-3 mb-3">
        <div>
          <h3 className="fw-bold mb-0">Kitchen Order Acceptance &amp; Preparation Board</h3>
          <div className="small text-muted">
            Exclusively receives payment-authorized customer orders — Accept / Reject tickets, track cooking stages &amp; dispatch riders
          </div>
        </div>
        <div className="d-flex flex-wrap gap-2">
          <button
            type="button"
            className={`btn btn-sm fw-bold px-3 ${tab === 'board' ? 'cz-btn-yellow' : 'btn-outline-dark'}`}
            onClick={() => setTab('board')}
          >
            <ChefHat size={15} className="me-1" /> Live Kitchen Queue ({pendingOrders.length} Incoming)
          </button>
          <button
            type="button"
            className={`btn btn-sm fw-bold px-3 ${tab === 'history' ? 'cz-btn-yellow' : 'btn-outline-dark'}`}
            onClick={() => setTab('history')}
          >
            <History size={15} className="me-1" /> Kitchen Slip &amp; Order Log ({authorizedOrders.length})
          </button>
        </div>
      </div>

      {/* Kitchen Operational KPIs (No Revenue/Profit Figures — Operations Only!) */}
      <div className="row g-3 mb-4">
        <div className="col-6 col-lg-3">
          <div className="cz-kpi-card py-3" style={{ borderColor: pendingOrders.length ? '#f15b25' : undefined }}>
            <div className="small text-muted fw-semibold">Awaiting Kitchen Accept / Reject</div>
            <div className="fs-4 fw-bold" style={{ color: '#f15b25' }}>
              {pendingOrders.length} Order{pendingOrders.length !== 1 ? 's' : ''}
            </div>
          </div>
        </div>
        <div className="col-6 col-lg-3">
          <div className="cz-kpi-card py-3">
            <div className="small text-muted fw-semibold">Active Kitchen Tickets</div>
            <div className="fs-4 fw-bold text-primary">{activeKitchenCount} In Progress</div>
          </div>
        </div>
        <div className="col-6 col-lg-3">
          <div className="cz-kpi-card py-3">
            <div className="small text-muted fw-semibold">Completed Tickets</div>
            <div className="fs-4 fw-bold text-success">{completedCount} Completed</div>
          </div>
        </div>
        <div className="col-6 col-lg-3">
          <div className="cz-kpi-card py-3">
            <div className="small text-muted fw-semibold">Riders Ready for Dispatch</div>
            <div className="fs-4 fw-bold text-dark">
              {availableRiders} / {riders.length} Online
            </div>
          </div>
        </div>
      </div>

      {tab === 'board' && (
        <>
          {/* Incoming Authorized Customer Orders (Accept / Reject) */}
          <div
            className="p-3 p-md-4 rounded-4 mb-4"
            style={{
              background: pendingOrders.length > 0 ? '#fffbeb' : '#ffffff',
              border: pendingOrders.length > 0 ? '2px solid #f15b25' : '1px solid #e5e7eb',
            }}
          >
            <div className="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-3">
              <h6 className="fw-bold mb-0 d-flex align-items-center gap-2" style={{ color: '#c2410c' }}>
                <ShieldCheck size={18} />
                Incoming Payment-Authorized Orders — Kitchen Accept / Reject ({pendingOrders.length})
              </h6>
              <span className="badge bg-success bg-opacity-10 text-success border border-success-subtle">
                Only Authorized Payments Shown
              </span>
            </div>

            {pendingOrders.length === 0 ? (
              <div className="text-center text-muted small py-3">
                <CheckCircle2 size={24} className="text-success mb-1" />
                <div>All incoming authorized customer orders have been processed!</div>
              </div>
            ) : (
              <div className="row g-3">
                {pendingOrders.map((o) => {
                  const reason = rejectReasons[o.id] || REJECT_REASONS[0];
                  return (
                    <div className="col-md-6 col-xl-4" key={o.id}>
                      <div className="bg-white p-3 rounded-3 border shadow-sm h-100 d-flex flex-column">
                        <div className="d-flex justify-content-between align-items-center mb-1">
                          <span className="fw-bold">{o.orderNumber}</span>
                          <span className="small text-muted">
                            <Clock size={12} className="me-1" />
                            {timeAgo(o.createdAt)}
                          </span>
                        </div>
                        <div className="d-flex flex-wrap gap-1 mb-2">
                          <span className="badge bg-dark text-warning">{o.paymentMethod}</span>
                          <span className="badge bg-success">
                            {o.paymentStatus === 'PAID' ? '✓ PAYMENT AUTHORIZED' : '✓ COD CONFIRMED'}
                          </span>
                          {o.transactionReference && (
                            <span className="badge bg-light text-dark border">{o.transactionReference}</span>
                          )}
                        </div>
                        <div className="small mb-2">
                          <div className="fw-semibold text-dark">{o.customerName}</div>
                          <div className="text-muted">
                            {o.items.map((i) => `${i.quantity}x ${i.menuItem?.name || 'Item'}`).join(', ')}
                          </div>
                          {o.notes && (
                            <div className="text-danger mt-1 fst-italic">Note: {o.notes}</div>
                          )}
                        </div>
                        <div className="mt-auto">
                          <select
                            className="form-select form-select-sm mb-2"
                            value={reason}
                            onChange={(e) =>
                              setRejectReasons((prev) => ({ ...prev, [o.id]: e.target.value }))
                            }
                          >
                            {REJECT_REASONS.map((r) => (
                              <option key={r} value={r}>
                                Reject reason: {r}
                              </option>
                            ))}
                          </select>
                          <div className="d-flex gap-2">
                            <button
                              type="button"
                              className="btn btn-sm btn-success flex-grow-1 fw-bold"
                              onClick={() => acceptOrder(o.id)}
                            >
                              <Check size={14} className="me-1" /> Accept Order
                            </button>
                            <button
                              type="button"
                              className="btn btn-sm btn-outline-danger flex-grow-1 fw-bold"
                              onClick={() => rejectOrder(o.id, reason)}
                            >
                              <X size={14} className="me-1" /> Reject
                            </button>
                          </div>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          {/* 5-Stage Kitchen Preparation & Rider Dispatch Kanban */}
          <div className="row g-3">
            {kitchenCols.map((col) => {
              const colOrders = authorizedOrders.filter((o) => o.status === col.status);
              return (
                <div className="col-md-6 col-xl" key={col.status}>
                  <div className="bg-white rounded-4 border overflow-hidden h-100 shadow-sm">
                    <div
                      className="p-2 px-3 fw-bold d-flex justify-content-between align-items-center"
                      style={{ background: col.bg, color: col.fg }}
                    >
                      <span>{col.title}</span>
                      <span className="badge bg-dark">{colOrders.length}</span>
                    </div>
                    <div className="p-2 d-flex flex-column gap-2">
                      {colOrders.length === 0 && (
                        <div className="text-center text-muted small py-4">No tickets</div>
                      )}
                      {colOrders.map((o) => (
                        <div key={o.id} className="p-2 rounded-3 border bg-light small">
                          <div className="d-flex justify-content-between align-items-center fw-bold mb-1">
                            <span>{o.orderNumber}</span>
                            <span className="text-muted fw-normal" style={{ fontSize: '0.72rem' }}>
                              <Clock size={11} className="me-1" />
                              {timeAgo(o.createdAt)}
                            </span>
                          </div>
                          <div className="d-flex flex-wrap gap-1 mb-1">
                            <span className="badge bg-dark text-warning">{o.paymentMethod}</span>
                            <span className={`badge ${o.paymentStatus === 'PAID' ? 'bg-success' : 'bg-secondary'}`}>
                              {o.paymentStatus === 'PAID' ? 'AUTHORIZED' : 'COD'}
                            </span>
                          </div>
                          <div className="text-dark mb-2">
                            {o.items.map((i) => `${i.quantity}x ${i.menuItem?.name || 'Item'}`).join(', ')}
                          </div>
                          {col.status === 'ACCEPTED' && (
                            <button
                              className="btn btn-sm cz-btn-orange w-100"
                              onClick={() => updateOrderStatus(o.id, 'PREPARING')}
                            >
                              Start Preparing
                            </button>
                          )}
                          {col.status === 'PREPARING' && (
                            <button
                              className="btn btn-sm btn-primary w-100 fw-bold"
                              onClick={() => updateOrderStatus(o.id, 'READY')}
                            >
                              Mark Ready
                            </button>
                          )}
                          {col.status === 'READY' && (
                            <div className="d-flex flex-column gap-1">
                              {!o.riderId ? (
                                <select
                                  className="form-select form-select-sm"
                                  defaultValue=""
                                  onChange={(e) => {
                                    if (e.target.value) assignRider(o.id, Number(e.target.value));
                                  }}
                                >
                                  <option value="">Assign Rider...</option>
                                  {riders.map((r) => (
                                    <option key={r.id} value={r.id}>
                                      {r.user.name} ({r.isAvailable ? 'Available' : 'Busy'})
                                    </option>
                                  ))}
                                </select>
                              ) : (
                                <div className="badge bg-dark text-warning py-1">
                                  <Bike size={12} className="me-1" /> {o.rider?.user.name}
                                </div>
                              )}
                              <button
                                className="btn btn-sm btn-success w-100 fw-bold"
                                onClick={() => updateOrderStatus(o.id, 'COMPLETED')}
                              >
                                Mark Completed
                              </button>
                            </div>
                          )}
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </>
      )}

      {/* Kitchen Ticket Slip Log */}
      {tab === 'history' && (
        <div className="bg-white rounded-4 border shadow-sm p-3">
          <h5 className="fw-bold mb-3">Authorized Kitchen Orders &amp; Printable Slips</h5>
          <div className="table-responsive">
            <table className="table table-sm align-middle mb-0">
              <thead>
                <tr>
                  <th>Order #</th>
                  <th>Customer</th>
                  <th>Items</th>
                  <th>Payment Authorization</th>
                  <th>Kitchen Status</th>
                  <th className="text-end">Kitchen Slip</th>
                </tr>
              </thead>
              <tbody>
                {authorizedOrders.map((o) => (
                  <tr key={o.id}>
                    <td className="fw-bold">{o.orderNumber}</td>
                    <td className="small fw-semibold">{o.customerName}</td>
                    <td className="small text-muted">
                      {o.items.map((i) => `${i.quantity}x ${i.menuItem?.name || 'Item'}`).join(', ')}
                    </td>
                    <td className="small">
                      <span className="badge bg-dark text-warning me-1">{o.paymentMethod}</span>
                      <span className={`badge ${o.paymentStatus === 'PAID' ? 'bg-success' : 'bg-secondary'}`}>
                        {o.paymentStatus === 'PAID' ? 'AUTHORIZED' : 'COD'}
                      </span>
                      {o.transactionReference && (
                        <div className="text-muted" style={{ fontSize: '0.73rem' }}>
                          {o.transactionReference}
                        </div>
                      )}
                    </td>
                    <td>
                      <span className="badge bg-warning text-dark">{o.status}</span>
                    </td>
                    <td className="text-end">
                      <button
                        type="button"
                        className="btn btn-sm btn-outline-dark py-0 px-2"
                        onClick={() => setReceiptOrder(o)}
                      >
                        <Printer size={13} className="me-1" /> Print Slip
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      <ThermalReceiptModal order={receiptOrder} onClose={() => setReceiptOrder(null)} />
    </div>
  );
};
