import React, { useState } from 'react';
import {
  CreditCard,
  Crosshair,
  MapPin,
  MessageCircle,
  Minus,
  Plus,
  ShoppingBag,
  Smartphone,
  Tag,
  Trash2,
  X,
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useApp } from '../context/AppContext';
import { PaymentMethod } from '../types';
import { WalletPaymentModal, WalletPaymentSuccess } from './WalletPaymentModal';

export const CartDrawer: React.FC = () => {
  const {
    cart,
    cartOpen,
    setCartOpen,
    updateCartQty,
    removeFromCart,
    cartSubtotal,
    cartDiscount,
    cartTotal,
    appliedPromo,
    applyPromoCode,
    clearPromo,
    orderMode,
    selectedBranch,
    user,
    placeOrder,
    showToast,
  } = useApp();

  const navigate = useNavigate();
  const [promoInput, setPromoInput] = useState('');
  const [promoMsg, setPromoMsg] = useState<{ ok: boolean; text: string } | null>(null);
  const [customerName, setCustomerName] = useState(user?.name || '');
  const [customerPhone, setCustomerPhone] = useState(user?.phone || '+92-300-1234567');
  const [deliveryAddress, setDeliveryAddress] = useState(
    'House 12, Street 4, Satellite Town, Rawalpindi',
  );
  const [customerCoords, setCustomerCoords] = useState<{ lat: number; lng: number } | null>(null);
  const [locating, setLocating] = useState(false);
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('STRIPE');
  const [cardLast4, setCardLast4] = useState('4242');
  const [walletModal, setWalletModal] = useState<'JAZZCASH' | 'EASYPAISA' | null>(null);
  const [placing, setPlacing] = useState(false);

  if (!cartOpen) return null;

  const handleUseGps = () => {
    if (!navigator.geolocation) {
      const fallback = {
        lat: Number((selectedBranch.lat + 0.0042).toFixed(4)),
        lng: Number((selectedBranch.lng + 0.0038).toFixed(4)),
      };
      setCustomerCoords(fallback);
      showToast('Pinned approximate delivery GPS coordinates!');
      return;
    }
    setLocating(true);
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const coords = {
          lat: Number(pos.coords.latitude.toFixed(5)),
          lng: Number(pos.coords.longitude.toFixed(5)),
        };
        setCustomerCoords(coords);
        setLocating(false);
        showToast(`GPS Location captured (${coords.lat}, ${coords.lng})`);
      },
      () => {
        const fallback = {
          lat: Number((selectedBranch.lat + 0.0042).toFixed(4)),
          lng: Number((selectedBranch.lng + 0.0038).toFixed(4)),
        };
        setCustomerCoords(fallback);
        setLocating(false);
        showToast('Using Satellite Town pin coordinates (enable browser GPS for exact pin).');
      },
      { timeout: 5000 },
    );
  };

  const handleApplyPromo = () => {
    const res = applyPromoCode(promoInput);
    setPromoMsg({ ok: res.ok, text: res.message });
    if (res.ok) setPromoInput('');
  };

  const completeCartOrder = async (walletReceipt?: WalletPaymentSuccess) => {
    setPlacing(true);
    try {
      const order = await placeOrder({
        customerName: customerName.trim() || 'Guest Customer',
        customerPhone: customerPhone.trim() || walletReceipt?.walletPhone,
        deliveryAddress:
          orderMode === 'DELIVERY' ? deliveryAddress : `Pickup — ${selectedBranch.name}`,
        deliveryLat: customerCoords?.lat ?? selectedBranch.lat + 0.004,
        deliveryLng: customerCoords?.lng ?? selectedBranch.lng + 0.004,
        paymentMethod,
        transactionReference: walletReceipt?.transactionReference,
        walletPhone: walletReceipt?.walletPhone,
        source: 'ONLINE',
      });
      setCartOpen(false);
      navigate(`/track?order=${order.orderNumber}`);
    } finally {
      setPlacing(false);
    }
  };

  const handleCheckout = async (e: React.FormEvent) => {
    e.preventDefault();
    if (cart.length === 0) return;
    if (paymentMethod === 'JAZZCASH' || paymentMethod === 'EASYPAISA') {
      setWalletModal(paymentMethod);
      return;
    }
    await completeCartOrder();
  };

  const handleWhatsappOrder = () => {
    const phone = import.meta.env.VITE_WHATSAPP_PHONE || '923001234567';
    const lines = cart.map(
      (c) => `• ${c.quantity}x ${c.menuItem.name} (${c.size || 'Regular'}) — Rs. ${c.unitPrice * c.quantity}`,
    );
    const msg = [
      `Hello ServeStack! I'd like to place an order (${orderMode}):`,
      ...lines,
      `Subtotal: Rs. ${cartSubtotal}`,
      appliedPromo ? `Discount (${appliedPromo.code}): -Rs. ${cartDiscount}` : null,
      `Total: Rs. ${cartTotal}`,
      `Name: ${customerName || 'Customer'}`,
      orderMode === 'DELIVERY' ? `Address: ${deliveryAddress}` : `Pickup Branch: ${selectedBranch.name}`,
      customerCoords
        ? `Customer Map Pin: https://maps.google.com/?q=${customerCoords.lat},${customerCoords.lng}`
        : null,
    ]
      .filter(Boolean)
      .join('\n');

    window.open(`https://wa.me/${phone}?text=${encodeURIComponent(msg)}`, '_blank');
    showToast('Opened WhatsApp with your prefilled ServeStack order!');
  };

  return (
    <div className="cz-drawer-backdrop" onClick={() => setCartOpen(false)}>
      <div className="cz-drawer" onClick={(e) => e.stopPropagation()}>
        <div
          className="p-3 d-flex align-items-center justify-content-between"
          style={{ background: '#ffcb05' }}
        >
          <div className="d-flex align-items-center gap-2 fw-bold fs-5">
            <ShoppingBag size={22} />
            <span>Your ServeStack Cart</span>
          </div>
          <button
            className="btn btn-sm btn-dark rounded-circle p-1"
            onClick={() => setCartOpen(false)}
          >
            <X size={18} />
          </button>
        </div>

        <div className="flex-grow-1 overflow-auto p-3">
          {cart.length === 0 ? (
            <div className="text-center py-5 text-muted">
              <ShoppingBag size={52} className="mb-3 opacity-25" />
              <h5 className="fw-bold text-dark">Your cart is empty!</h5>
              <p className="small">Add some cheesy pizzas, crispy burgers, or loaded fries to get started.</p>
              <button
                className="btn cz-btn-yellow px-4 mt-2"
                onClick={() => setCartOpen(false)}
              >
                Explore Menu
              </button>
            </div>
          ) : (
            <>
              <div className="d-flex flex-column gap-2 mb-3">
                {cart.map((c) => (
                  <div
                    key={`${c.menuItem.id}-${c.size}`}
                    className="d-flex align-items-center gap-3 p-2 rounded-3 border bg-light"
                  >
                    <img
                      src={c.menuItem.imageUrl || ''}
                      alt={c.menuItem.name}
                      referrerPolicy="no-referrer"
                      className="rounded-3 object-fit-cover"
                      style={{ width: 62, height: 62 }}
                    />
                    <div className="flex-grow-1 min-w-0">
                      <div className="fw-bold text-truncate">{c.menuItem.name}</div>
                      <div className="small text-muted">
                        {c.size || 'Regular'}
                        {c.addons?.length ? ` • +${c.addons.join(', ')}` : ''}
                      </div>
                      <div className="fw-bold text-danger small">
                        Rs. {(c.unitPrice * c.quantity).toLocaleString()}
                      </div>
                    </div>
                    <div className="d-flex align-items-center gap-1">
                      <button
                        className="btn btn-sm btn-outline-dark rounded-circle p-1"
                        onClick={() => updateCartQty(c.menuItem.id, -1, c.size)}
                      >
                        <Minus size={13} />
                      </button>
                      <span className="fw-bold px-2">{c.quantity}</span>
                      <button
                        className="btn btn-sm cz-btn-yellow rounded-circle p-1"
                        onClick={() => updateCartQty(c.menuItem.id, 1, c.size)}
                      >
                        <Plus size={13} />
                      </button>
                      <button
                        className="btn btn-sm text-danger ms-1 p-1"
                        onClick={() => removeFromCart(c.menuItem.id, c.size)}
                      >
                        <Trash2 size={15} />
                      </button>
                    </div>
                  </div>
                ))}
              </div>

              {/* Promo Code Box */}
              <div className="p-3 rounded-3 border bg-white mb-3">
                <label className="small fw-bold mb-1 d-flex align-items-center gap-1">
                  <Tag size={14} className="text-warning" /> Promo Code (Try PIZZA20 or SAVE150)
                </label>
                {appliedPromo ? (
                  <div className="d-flex align-items-center justify-content-between bg-success bg-opacity-10 text-success px-3 py-2 rounded-3 small fw-bold">
                    <span>
                      {appliedPromo.code} applied (-Rs. {cartDiscount})
                    </span>
                    <button className="btn btn-sm btn-link text-danger p-0" onClick={clearPromo}>
                      Remove
                    </button>
                  </div>
                ) : (
                  <div className="input-group input-group-sm">
                    <input
                      type="text"
                      className="form-control"
                      placeholder="Enter promo code"
                      value={promoInput}
                      onChange={(e) => setPromoInput(e.target.value)}
                    />
                    <button className="btn btn-dark fw-bold" type="button" onClick={handleApplyPromo}>
                      Apply
                    </button>
                  </div>
                )}
                {promoMsg && !appliedPromo && (
                  <div className={`small mt-1 ${promoMsg.ok ? 'text-success' : 'text-danger'}`}>
                    {promoMsg.text}
                  </div>
                )}
              </div>

              {/* Checkout Details Form */}
              <form id="cart-checkout-form" onSubmit={handleCheckout} className="d-flex flex-column gap-2">
                <div className="row g-2">
                  <div className="col-6">
                    <label className="small fw-semibold">Full Name</label>
                    <input
                      className="form-control form-control-sm"
                      required
                      value={customerName}
                      onChange={(e) => setCustomerName(e.target.value)}
                      placeholder="Ali Raza"
                    />
                  </div>
                  <div className="col-6">
                    <label className="small fw-semibold">Phone</label>
                    <input
                      className="form-control form-control-sm"
                      required
                      value={customerPhone}
                      onChange={(e) => setCustomerPhone(e.target.value)}
                    />
                  </div>
                </div>

                {orderMode === 'DELIVERY' && (
                  <div>
                    <div className="d-flex justify-content-between align-items-center mb-1">
                      <label className="small fw-semibold d-flex align-items-center gap-1 mb-0">
                        <MapPin size={13} className="text-danger" /> Delivery Address & Customer GPS
                      </label>
                      <button
                        type="button"
                        onClick={handleUseGps}
                        disabled={locating}
                        className="btn btn-link btn-sm p-0 text-decoration-none fw-bold text-danger d-inline-flex align-items-center gap-1"
                        style={{ fontSize: '0.75rem' }}
                      >
                        <Crosshair size={13} /> {locating ? 'Locating...' : 'Use My GPS'}
                      </button>
                    </div>
                    <input
                      className="form-control form-control-sm"
                      required
                      value={deliveryAddress}
                      onChange={(e) => setDeliveryAddress(e.target.value)}
                    />
                    {customerCoords && (
                      <div className="mt-1 d-flex justify-content-between align-items-center small text-success fw-semibold" style={{ fontSize: '0.74rem' }}>
                        <span>📍 GPS Pin: {customerCoords.lat}, {customerCoords.lng}</span>
                        <a
                          href={`https://www.google.com/maps/dir/?api=1&origin=${selectedBranch.lat},${selectedBranch.lng}&destination=${customerCoords.lat},${customerCoords.lng}`}
                          target="_blank"
                          rel="noreferrer"
                          className="text-dark"
                        >
                          Preview Route ↗
                        </a>
                      </div>
                    )}
                  </div>
                )}

                <div>
                  <label className="small fw-semibold mb-2 d-block">Payment Method</label>
                  <div className="row g-2">
                    <div className="col-6">
                      <button
                        type="button"
                        className="btn btn-sm w-100 py-2 px-2 d-flex align-items-center justify-content-center gap-2 fw-bold rounded-3"
                        style={{
                          height: 48,
                          background: paymentMethod === 'STRIPE' ? '#f5f3ff' : '#ffffff',
                          color: '#4f46e5',
                          border: paymentMethod === 'STRIPE' ? '2px solid #635bff' : '1.5px solid #e5e7eb',
                          boxShadow: paymentMethod === 'STRIPE' ? '0 3px 10px rgba(99,91,255,0.2)' : 'none',
                        }}
                        onClick={() => setPaymentMethod('STRIPE')}
                      >
                        <img
                          src="/logos/stripe.png"
                          alt="Stripe"
                          style={{ height: 26, width: 26, objectFit: 'contain' }}
                        />
                        <span>Stripe</span>
                      </button>
                    </div>
                    <div className="col-6">
                      <button
                        type="button"
                        className="btn btn-sm w-100 py-2 px-2 d-flex align-items-center justify-content-center gap-1 fw-bold rounded-3"
                        style={{
                          height: 48,
                          background: paymentMethod === 'CASH' ? '#111827' : '#ffffff',
                          color: paymentMethod === 'CASH' ? '#fbd116' : '#111827',
                          border: paymentMethod === 'CASH' ? '2px solid #fbd116' : '1.5px solid #e5e7eb',
                        }}
                        onClick={() => setPaymentMethod('CASH')}
                      >
                        Cash on Delivery
                      </button>
                    </div>
                    <div className="col-6">
                      <button
                        type="button"
                        className="btn btn-sm w-100 py-1 px-2 d-flex align-items-center justify-content-center rounded-3"
                        style={{
                          height: 48,
                          background: paymentMethod === 'JAZZCASH' ? '#fff5f5' : '#ffffff',
                          border: paymentMethod === 'JAZZCASH' ? '2px solid #c8102e' : '1.5px solid #e5e7eb',
                          boxShadow: paymentMethod === 'JAZZCASH' ? '0 3px 10px rgba(200,16,46,0.2)' : 'none',
                        }}
                        onClick={() => setPaymentMethod('JAZZCASH')}
                        title="Pay with JazzCash"
                      >
                        <img
                          src="/logos/jazzcash.png"
                          alt="JazzCash"
                          style={{ height: 34, maxWidth: '100%', objectFit: 'contain' }}
                        />
                      </button>
                    </div>
                    <div className="col-6">
                      <button
                        type="button"
                        className="btn btn-sm w-100 py-1 px-2 d-flex align-items-center justify-content-center rounded-3"
                        style={{
                          height: 48,
                          background: paymentMethod === 'EASYPAISA' ? '#f0fdf4' : '#ffffff',
                          border: paymentMethod === 'EASYPAISA' ? '2px solid #00a859' : '1.5px solid #e5e7eb',
                          boxShadow: paymentMethod === 'EASYPAISA' ? '0 3px 10px rgba(0,168,89,0.2)' : 'none',
                        }}
                        onClick={() => setPaymentMethod('EASYPAISA')}
                        title="Pay with Easypaisa"
                      >
                        <img
                          src="/logos/easypaisa.png"
                          alt="Easypaisa"
                          style={{ height: 34, maxWidth: '100%', objectFit: 'contain' }}
                        />
                      </button>
                    </div>
                  </div>
                </div>

                {paymentMethod === 'STRIPE' && (
                  <div className="p-2 rounded-3 bg-light border small">
                    <div className="fw-bold mb-1 d-flex align-items-center gap-2" style={{ color: '#4f46e5' }}>
                      <img src="/logos/stripe.png" alt="Stripe" style={{ height: 20, width: 20, objectFit: 'contain' }} />
                      <span>Stripe Secure Test Checkout</span>
                    </div>
                    <input
                      className="form-control form-control-sm"
                      value={`•••• •••• •••• ${cardLast4}   12/28   CVC 424`}
                      onChange={(e) => setCardLast4(e.target.value.slice(-4))}
                      readOnly
                    />
                    <div className="text-muted mt-1" style={{ fontSize: '0.72rem' }}>
                      Calls `/api/payments/create-intent` & `/api/payments/confirm` automatically
                    </div>
                  </div>
                )}
              </form>
            </>
          )}
        </div>

        {cart.length > 0 && (
          <div className="p-3 border-top bg-light">
            <div className="d-flex justify-content-between small mb-1">
              <span className="text-muted">Subtotal</span>
              <span className="fw-semibold">Rs. {cartSubtotal.toLocaleString()}</span>
            </div>
            {cartDiscount > 0 && (
              <div className="d-flex justify-content-between small text-success mb-1">
                <span>Discount ({appliedPromo?.code})</span>
                <span className="fw-bold">- Rs. {cartDiscount.toLocaleString()}</span>
              </div>
            )}
            <div className="d-flex justify-content-between small mb-2">
              <span className="text-muted">Delivery Fee</span>
              <span className="text-success fw-bold">FREE</span>
            </div>
            <div className="d-flex justify-content-between fs-5 fw-bold mb-3">
              <span>Grand Total</span>
              <span className="text-danger">Rs. {cartTotal.toLocaleString()}</span>
            </div>

            <button
              type="submit"
              form="cart-checkout-form"
              disabled={placing}
              className="btn cz-btn-orange w-100 py-2 mb-2"
            >
              {placing ? 'Placing Order...' : `Place Order • Rs. ${cartTotal.toLocaleString()}`}
            </button>
            <button
              type="button"
              onClick={handleWhatsappOrder}
              className="btn btn-success w-100 py-2 fw-bold d-flex align-items-center justify-content-center gap-2"
            >
              <MessageCircle size={17} /> Order via WhatsApp Handoff
            </button>
          </div>
        )}
      </div>

      <WalletPaymentModal
        open={walletModal !== null}
        provider={walletModal || 'JAZZCASH'}
        amount={cartTotal}
        orderLabel={`ServeStack Online Order (${cart.length} item${cart.length > 1 ? 's' : ''})`}
        onClose={() => setWalletModal(null)}
        onSuccess={async (receipt) => {
          setWalletModal(null);
          await completeCartOrder(receipt);
        }}
      />
    </div>
  );
};
