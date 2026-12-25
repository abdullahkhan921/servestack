import React from 'react';
import { CheckCircle2, Printer, X } from 'lucide-react';
import { Order } from '../types';

interface Props {
  order: Order | null;
  cashReceived?: number;
  onClose: () => void;
}

export const ThermalReceiptModal: React.FC<Props> = ({
  order,
  cashReceived,
  onClose,
}) => {
  if (!order) return null;

  const changeDue =
    order.paymentMethod === 'CASH' && cashReceived && cashReceived > order.total
      ? cashReceived - order.total
      : 0;

  return (
    <div
      className="modal d-block"
      role="dialog"
      aria-modal="true"
      style={{ background: 'rgba(0,0,0,0.6)', zIndex: 1110 }}
      onClick={onClose}
    >
      <div className="modal-dialog modal-dialog-centered modal-sm" onClick={(e) => e.stopPropagation()}>
        <div className="modal-content rounded-4 overflow-hidden border-0 shadow-lg">
          <div className="p-3 d-flex justify-content-between align-items-center" style={{ background: '#fbd116' }}>
            <span className="fw-bold d-flex align-items-center gap-1">
              <CheckCircle2 size={18} /> POS Receipt
            </span>
            <button className="btn btn-sm btn-dark rounded-circle p-1" onClick={onClose}>
              <X size={15} />
            </button>
          </div>

          <div className="p-4 bg-white" style={{ fontFamily: 'monospace' }}>
            <div className="text-center border-bottom pb-2 mb-2">
              <div className="fw-bold fs-5">SERVESTACK</div>
              <div className="small text-muted">Satellite Town, Rawalpindi</div>
              <div className="small text-muted">UAN: 111-44-66-99</div>
            </div>

            <div className="small mb-2 border-bottom pb-2">
              <div className="d-flex justify-content-between">
                <span>Order #:</span>
                <strong>{order.orderNumber}</strong>
              </div>
              <div className="d-flex justify-content-between">
                <span>Type:</span>
                <strong>{order.orderType || order.source}{order.tableNumber ? ` (T-${order.tableNumber})` : ''}</strong>
              </div>
              <div className="d-flex justify-content-between">
                <span>Customer:</span>
                <strong>{order.customerName}</strong>
              </div>
              <div className="d-flex justify-content-between">
                <span>Date:</span>
                <span>{new Date(order.createdAt).toLocaleString()}</span>
              </div>
            </div>

            <div className="small border-bottom pb-2 mb-2">
              {order.items.map((item) => (
                <div key={item.id} className="d-flex justify-content-between mb-1">
                  <span className="text-truncate pe-2">
                    {item.quantity}x {item.menuItem?.name || `Item #${item.menuItemId}`}
                  </span>
                  <span>Rs. {item.lineTotal.toLocaleString()}</span>
                </div>
              ))}
            </div>

            <div className="small mb-2">
              <div className="d-flex justify-content-between">
                <span>Subtotal</span>
                <span>Rs. {order.subtotal.toLocaleString()}</span>
              </div>
              {order.discount > 0 && (
                <div className="d-flex justify-content-between text-success">
                  <span>Discount</span>
                  <span>- Rs. {order.discount.toLocaleString()}</span>
                </div>
              )}
              {order.tax > 0 && (
                <div className="d-flex justify-content-between">
                  <span>GST (16%)</span>
                  <span>Rs. {order.tax.toLocaleString()}</span>
                </div>
              )}
              <div className="d-flex justify-content-between fw-bold fs-6 mt-1 pt-1 border-top">
                <span>GRAND TOTAL</span>
                <span>Rs. {order.total.toLocaleString()}</span>
              </div>
            </div>

            <div className="small bg-light p-2 rounded-2 border mb-3">
              <div className="d-flex justify-content-between">
                <span>Payment:</span>
                <strong>{order.paymentMethod} ({order.paymentStatus})</strong>
              </div>
              {order.transactionReference && (
                <div className="d-flex justify-content-between">
                  <span>Tx Ref:</span>
                  <strong>{order.transactionReference}</strong>
                </div>
              )}
              {changeDue > 0 && (
                <div className="d-flex justify-content-between text-success fw-bold">
                  <span>Change Returned:</span>
                  <span>Rs. {changeDue.toLocaleString()}</span>
                </div>
              )}
            </div>

            <div className="text-center small text-muted mb-3">
              Thank you for dining with ServeStack!
            </div>

            <div className="d-flex gap-2">
              <button
                type="button"
                className="btn btn-dark btn-sm flex-grow-1 fw-bold d-inline-flex align-items-center justify-content-center gap-1"
                onClick={() => window.print()}
              >
                <Printer size={14} /> Print
              </button>
              <button
                type="button"
                className="btn cz-btn-yellow btn-sm flex-grow-1"
                onClick={onClose}
              >
                Done
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
