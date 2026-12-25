import React, { useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import {
  Bike,
  CheckCircle2,
  MapPin,
  Navigation,
  RefreshCw,
  Search,
  XCircle,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { OrderStatus } from '../types';

const STEPS: { key: OrderStatus; label: string }[] = [
  { key: 'PENDING', label: 'Placed' },
  { key: 'ACCEPTED', label: 'Accepted' },
  { key: 'PREPARING', label: 'Preparing' },
  { key: 'READY', label: 'Ready' },
  { key: 'OUT_FOR_DELIVERY', label: 'On the Way' },
  { key: 'COMPLETED', label: 'Delivered' },
];

export const TrackOrderPage: React.FC = () => {
  const { orders, reorderOrder, selectedBranch } = useApp();
  const [params] = useSearchParams();
  const [query, setQuery] = useState(params.get('order') || orders[0]?.orderNumber || '');

  const activeOrder =
    orders.find((o) => o.orderNumber.toLowerCase() === query.trim().toLowerCase()) ||
    orders[0];

  const activeIdx = activeOrder
    ? STEPS.findIndex((s) => s.key === activeOrder.status)
    : -1;

  return (
    <div className="container-xl py-4">
      <div className="d-flex flex-wrap justify-content-between align-items-center gap-3 mb-4">
        <div className="cz-section-heading mb-0">
          <h3 className="fw-bold mb-0">Live Order Tracking & Re-order</h3>
        </div>
        <div className="input-group" style={{ maxWidth: 340 }}>
          <span className="input-group-text bg-white">
            <Search size={16} />
          </span>
          <input
            className="form-control"
            placeholder="Enter Order # (e.g. ORD-1001)"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
        </div>
      </div>

      {activeOrder && (
        <div className="card border-0 shadow-sm rounded-4 mb-4 overflow-hidden">
          <div
            className="p-3 px-4 d-flex flex-wrap justify-content-between align-items-center gap-2"
            style={{ background: '#191919', color: '#ffcb05' }}
          >
            <div>
              <span className="fw-bold fs-5">{activeOrder.orderNumber}</span>
              <span className="ms-3 badge bg-warning text-dark">{activeOrder.status}</span>
              <span className="ms-2 badge bg-light text-dark">
                Payment: {activeOrder.paymentMethod} ({activeOrder.paymentStatus})
              </span>
            </div>
            <button
              className="btn btn-sm cz-btn-yellow px-3 d-inline-flex align-items-center gap-1"
              onClick={async () => {
                const reordered = await reorderOrder(activeOrder.id);
                if (reordered) setQuery(reordered.orderNumber);
              }}
            >
              <RefreshCw size={14} /> Re-order This Meal
            </button>
          </div>

          <div className="p-4">
            {activeOrder.status === 'REJECTED' || activeOrder.status === 'CANCELLED' ? (
              <div className="alert alert-danger d-flex align-items-center gap-2">
                <XCircle size={20} />
                <div>
                  <strong>Order {activeOrder.status}:</strong>{' '}
                  {activeOrder.rejectionReason || 'This order was cancelled.'}
                </div>
              </div>
            ) : (
              <div className="row g-2 mb-4">
                {STEPS.map((step, idx) => {
                  const done = idx <= activeIdx;
                  return (
                    <div className="col-4 col-md-2 text-center" key={step.key}>
                      <div
                        className={`p-2 rounded-3 fw-bold small ${
                          done
                            ? 'bg-warning text-dark border border-dark'
                            : 'bg-light text-muted border'
                        }`}
                      >
                        <CheckCircle2 size={16} className="mb-1 d-block mx-auto" />
                        {step.label}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}

            <div className="row g-4">
              <div className="col-md-6">
                <h6 className="fw-bold mb-2">Order Items</h6>
                <div className="list-group mb-3">
                  {activeOrder.items.map((item) => (
                    <div
                      key={item.id}
                      className="list-group-item d-flex justify-content-between small"
                    >
                      <span>
                        <strong>{item.quantity}x</strong> {item.menuItem?.name || `Item #${item.menuItemId}`}
                      </span>
                      <span className="fw-bold">Rs. {item.lineTotal.toLocaleString()}</span>
                    </div>
                  ))}
                  <div className="list-group-item d-flex justify-content-between fw-bold bg-light">
                    <span>Total Paid / Due</span>
                    <span className="text-danger">Rs. {activeOrder.total.toLocaleString()}</span>
                  </div>
                </div>
              </div>

              <div className="col-md-6">
                <h6 className="fw-bold mb-2">Delivery & Assigned Rider</h6>
                <div className="p-3 rounded-3 bg-light border mb-3 small">
                  <div className="mb-2">
                    <MapPin size={14} className="text-danger me-1" />
                    <strong>Customer Address:</strong>{' '}
                    {activeOrder.deliveryAddress || selectedBranch.address}
                  </div>
                  {activeOrder.rider ? (
                    <div className="p-2 rounded-3 bg-white border d-flex justify-content-between align-items-center">
                      <div>
                        <div className="fw-bold d-flex align-items-center gap-1">
                          <Bike size={15} className="text-warning" /> {activeOrder.rider.user.name}
                        </div>
                        <div className="text-muted">
                          {activeOrder.rider.vehicleType} ({activeOrder.rider.vehicleNumber}) •{' '}
                          {activeOrder.rider.user.phone}
                        </div>
                      </div>
                      <span className="badge bg-dark text-warning">{activeOrder.deliveryStatus}</span>
                    </div>
                  ) : (
                    <div className="text-muted">No rider assigned yet (waiting for kitchen dispatch).</div>
                  )}
                </div>

                <a
                  href={`https://www.google.com/maps/dir/?api=1&origin=${selectedBranch.lat},${selectedBranch.lng}&destination=${
                    activeOrder.deliveryLat || selectedBranch.lat + 0.004
                  },${activeOrder.deliveryLng || selectedBranch.lng + 0.004}`}
                  target="_blank"
                  rel="noreferrer"
                  className="btn cz-btn-orange btn-sm px-3 d-inline-flex align-items-center gap-1"
                >
                  <Navigation size={14} /> Open Live Route in Google Maps
                </a>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Recent Orders History with Quick Track & Re-order */}
      <h5 className="fw-bold mb-3">Recent Orders</h5>
      <div className="row g-3">
        {orders.map((o) => (
          <div className="col-md-6 col-lg-4" key={o.id}>
            <div className="cz-kpi-card h-100 d-flex flex-column">
              <div className="d-flex justify-content-between align-items-center mb-2">
                <span className="fw-bold">{o.orderNumber}</span>
                <span className="badge bg-dark text-warning">{o.status}</span>
              </div>
              <div className="small text-muted mb-2">
                {o.customerName} • {o.items.length} item(s) • <strong>Rs. {o.total.toLocaleString()}</strong>
              </div>
              <div className="mt-auto d-flex gap-2">
                <button
                  className="btn btn-sm btn-outline-dark flex-grow-1 fw-semibold"
                  onClick={() => setQuery(o.orderNumber)}
                >
                  Track
                </button>
                <button
                  className="btn btn-sm cz-btn-yellow flex-grow-1"
                  onClick={async () => {
                    const next = await reorderOrder(o.id);
                    if (next) setQuery(next.orderNumber);
                  }}
                >
                  Re-order
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
