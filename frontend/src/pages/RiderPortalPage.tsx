import React from 'react';
import { Bike, CheckCircle2, MapPin, Navigation, Radio } from 'lucide-react';
import { useApp } from '../context/AppContext';

export const RiderPortalPage: React.FC = () => {
  const { riders, orders, updateDeliveryStatus, updateRiderLocation } = useApp();
  const activeRider = riders[0];
  const assignedOrders = orders.filter((o) => o.riderId === activeRider?.id);

  return (
    <div className="container-xl py-4">
      <div className="cz-section-heading">
        <h3 className="fw-bold mb-0">ServeStack Rider Delivery Portal</h3>
      </div>

      {activeRider && (
        <div className="cz-kpi-card mb-4 d-flex flex-wrap justify-content-between align-items-center gap-3" style={{ background: '#191919', color: '#fff' }}>
          <div className="d-flex align-items-center gap-3">
            <div className="p-3 rounded-circle" style={{ background: '#ffcb05', color: '#191919' }}>
              <Bike size={28} />
            </div>
            <div>
              <h5 className="fw-bold mb-0 text-warning">{activeRider.user.name}</h5>
              <div className="small text-white-50">
                {activeRider.vehicleType} • {activeRider.vehicleNumber} • {activeRider.totalDeliveries} completed deliveries
              </div>
              <div className="small text-white-50">
                Live GPS: {activeRider.currentLat.toFixed(4)}, {activeRider.currentLng.toFixed(4)}
              </div>
            </div>
          </div>
          <div className="d-flex gap-2">
            <button
              className="btn cz-btn-yellow btn-sm px-3"
              onClick={() =>
                updateRiderLocation(
                  activeRider.id,
                  Number((activeRider.currentLat + 0.0012).toFixed(4)),
                  Number((activeRider.currentLng + 0.0009).toFixed(4)),
                )
              }
            >
              <Radio size={15} className="me-1" /> Broadcast Live GPS
            </button>
            <button
              className={`btn btn-sm fw-bold ${activeRider.isAvailable ? 'btn-success' : 'btn-outline-light'}`}
              onClick={() =>
                updateRiderLocation(
                  activeRider.id,
                  activeRider.currentLat,
                  activeRider.currentLng,
                  !activeRider.isAvailable,
                )
              }
            >
              {activeRider.isAvailable ? '● Online & Available' : '○ Busy on Delivery'}
            </button>
          </div>
        </div>
      )}

      <h5 className="fw-bold mb-3">Assigned Deliveries ({assignedOrders.length})</h5>
      <div className="row g-3">
        {assignedOrders.map((order) => (
          <div className="col-md-6" key={order.id}>
            <div className="cz-kpi-card h-100 d-flex flex-column">
              <div className="d-flex justify-content-between align-items-center mb-2">
                <span className="fw-bold fs-5">{order.orderNumber}</span>
                <span className="badge bg-dark text-warning">{order.deliveryStatus}</span>
              </div>
              <div className="small mb-2">
                <strong>Customer:</strong> {order.customerName} ({order.customerPhone || 'N/A'})
              </div>
              <div className="small text-muted mb-3">
                <MapPin size={14} className="text-danger me-1" />
                {order.deliveryAddress || 'Satellite Town, Rawalpindi'}
              </div>
              <div className="small fw-bold text-danger mb-3">
                Collect / Total: Rs. {order.total.toLocaleString()} ({order.paymentMethod} — {order.paymentStatus})
              </div>

              <div className="mt-auto d-flex flex-wrap gap-2">
                <a
                  href={`https://www.google.com/maps/dir/?api=1&destination=${order.deliveryLat || 33.6401},${order.deliveryLng || 73.0761}`}
                  target="_blank"
                  rel="noreferrer"
                  className="btn btn-sm btn-outline-dark fw-bold"
                >
                  <Navigation size={14} className="me-1" /> Navigate
                </a>
                {order.deliveryStatus === 'ASSIGNED' && (
                  <button
                    className="btn btn-sm cz-btn-yellow flex-grow-1"
                    onClick={() => updateDeliveryStatus(order.id, 'PICKED_UP')}
                  >
                    Mark Picked Up
                  </button>
                )}
                {(order.deliveryStatus === 'PICKED_UP' || order.deliveryStatus === 'ASSIGNED') && (
                  <button
                    className="btn btn-sm cz-btn-orange flex-grow-1"
                    onClick={() => updateDeliveryStatus(order.id, 'OUT_FOR_DELIVERY')}
                  >
                    Out for Delivery
                  </button>
                )}
                {order.deliveryStatus !== 'DELIVERED' && (
                  <button
                    className="btn btn-sm btn-success fw-bold flex-grow-1"
                    onClick={() => updateDeliveryStatus(order.id, 'DELIVERED')}
                  >
                    <CheckCircle2 size={14} className="me-1" /> Mark Delivered
                  </button>
                )}
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
