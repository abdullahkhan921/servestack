import React, { useState } from 'react';
import {
  Banknote,
  Bike,
  Check,
  ChefHat,
  Clock,
  CreditCard,
  History,
  Minus,
  Plus,
  Printer,
  Receipt,
  Search,
  Smartphone,
  Trash2,
  X,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { MenuItem, Order, OrderStatus, PaymentMethod } from '../types';
import {
  WalletPaymentModal,
  WalletPaymentSuccess,
} from '../components/WalletPaymentModal';
import { ThermalReceiptModal } from '../components/ThermalReceiptModal';

const REJECT_REASONS = [
  'Item temporarily out of stock',
  'Kitchen overloaded — unable to fulfill in time',
  'Outside delivery coverage zone',
  'Unable to reach customer phone',
];

export const PosKitchenPage: React.FC = () => {
  const {
    categories,
    menuItems,
    orders,
    riders,
    placeOrder,
    acceptOrder,
    rejectOrder,
    updateOrderStatus,
    assignRider,
  } = useApp();

  const [tab, setTab] = useState<'pos' | 'kitchen' | 'history'>('pos');
  const [selectedCategory, setSelectedCategory] = useState<string>('ALL');
  const [search, setSearch] = useState('');

  // POS Register State
  const [posItems, setPosItems] = useState<{ menuItem: MenuItem; quantity: number }[]>([]);
  const [orderType, setOrderType] = useState<'DINE_IN' | 'TAKEAWAY' | 'DELIVERY'>('DINE_IN');
  const [tableNumber, setTableNumber] = useState('04');
  const [customerName, setCustomerName] = useState('Walk-in Customer');
  const [customerPhone, setCustomerPhone] = useState('');
  const [discountPercent, setDiscountPercent] = useState<number>(0);
  const [applyGst, setApplyGst] = useState<boolean>(false);
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('CASH');
  const [cashReceived, setCashReceived] = useState<string>('');
  const [notes, setNotes] = useState('');

  // Modals State
  const [walletModal, setWalletModal] = useState<'JAZZCASH' | 'EASYPAISA' | null>(null);
  const [receiptOrder, setReceiptOrder] = useState<Order | null>(null);
  const [receiptCashGiven, setReceiptCashGiven] = useState<number | undefined>(undefined);
  const [rejectReasons, setRejectReasons] = useState<Record<number, string>>({});

  const addPosItem = (item: MenuItem) => {
    setPosItems((prev) => {
      const idx = prev.findIndex((p) => p.menuItem.id === item.id);
      if (idx >= 0) {
        const next = [...prev];
        next[idx] = { ...next[idx], quantity: next[idx].quantity + 1 };
        return next;
      }
      return [...prev, { menuItem: item, quantity: 1 }];
    });
  };

  const updatePosQty = (menuItemId: number, delta: number) => {
    setPosItems((prev) =>
      prev
        .map((p) =>
          p.menuItem.id === menuItemId ? { ...p, quantity: p.quantity + delta } : p,
        )
        .filter((p) => p.quantity > 0),
    );
  };

  const removePosItem = (menuItemId: number) => {
    setPosItems((prev) => prev.filter((p) => p.menuItem.id !== menuItemId));
  };

  const getTicketQty = (id: number) =>
    posItems.find((p) => p.menuItem.id === id)?.quantity || 0;

  const posSubtotal = posItems.reduce((s, p) => s + p.menuItem.price * p.quantity, 0);
  const posDiscount = Math.round((posSubtotal * discountPercent) / 100);
  const posTax = applyGst ? Math.round((posSubtotal - posDiscount) * 0.16) : 0;
  const posTotal = Math.max(0, posSubtotal - posDiscount + posTax);
  const cashNum = Number(cashReceived) || 0;
  const changeDue = paymentMethod === 'CASH' && cashNum > posTotal ? cashNum - posTotal : 0;

  const finalizeOrder = async (walletReceipt?: WalletPaymentSuccess) => {
    const created = await placeOrder({
      customerName: customerName.trim() || 'Walk-in POS',
      customerPhone: customerPhone.trim() || walletReceipt?.walletPhone || undefined,
      paymentMethod,
      source: 'POS',
      orderType,
      tableNumber: orderType === 'DINE_IN' ? tableNumber : undefined,
      discountAmount: posDiscount,
      taxAmount: posTax,
      transactionReference: walletReceipt?.transactionReference,
      walletPhone: walletReceipt?.walletPhone,
      notes: notes.trim() || undefined,
      customItems: posItems,
    });

    setReceiptCashGiven(paymentMethod === 'CASH' ? cashNum : undefined);
    setReceiptOrder(created);
    setPosItems([]);
    setCashReceived('');
    setDiscountPercent(0);
    setNotes('');
  };

  const handlePosSubmit = async () => {
    if (posItems.length === 0) return;
    if (paymentMethod === 'JAZZCASH' || paymentMethod === 'EASYPAISA') {
      setWalletModal(paymentMethod);
      return;
    }
    await finalizeOrder();
  };

  const filteredMenu = menuItems.filter((item) => {
    const okAvail = item.isAvailable;
    const okCat = selectedCategory === 'ALL' || item.category?.name === selectedCategory;
    const okSearch =
      !search.trim() ||
      item.name.toLowerCase().includes(search.toLowerCase()) ||
      (item.category?.name || '').toLowerCase().includes(search.toLowerCase());
    return okAvail && okCat && okSearch;
  });

  const pendingOrders = orders.filter((o) => o.status === 'PENDING');
  const activeKitchenCount = orders.filter((o) =>
    ['ACCEPTED', 'PREPARING', 'READY', 'OUT_FOR_DELIVERY'].includes(o.status),
  ).length;
  const todayRevenue = orders
    .filter((o) => o.status !== 'CANCELLED' && o.status !== 'REJECTED')
    .reduce((s, o) => s + o.total, 0);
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
      {/* Top Header & Portal Switch */}
      <div className="d-flex flex-wrap justify-content-between align-items-center gap-3 mb-3">
        <div>
          <h3 className="fw-bold mb-0">ServeStack POS Terminal &amp; Kitchen Operations</h3>
          <div className="small text-muted">
            Supports Cash Register, Card/Stripe, <strong>JazzCash</strong> &amp; <strong>Easypaisa</strong> Wallet Checkout, Live Kitchen Board &amp; Rider Dispatch
          </div>
        </div>
        <div className="btn-group">
          <button
            type="button"
            className={`btn btn-sm fw-bold px-3 ${tab === 'pos' ? 'cz-btn-yellow' : 'btn-outline-dark'}`}
            onClick={() => setTab('pos')}
          >
            <Receipt size={15} className="me-1" /> POS Register ({pendingOrders.length} Incoming)
          </button>
          <button
            type="button"
            className={`btn btn-sm fw-bold px-3 ${tab === 'kitchen' ? 'cz-btn-yellow' : 'btn-outline-dark'}`}
            onClick={() => setTab('kitchen')}
          >
            <ChefHat size={15} className="me-1" /> Kitchen &amp; Dispatch ({activeKitchenCount})
          </button>
          <button
            type="button"
            className={`btn btn-sm fw-bold px-3 ${tab === 'history' ? 'cz-btn-yellow' : 'btn-outline-dark'}`}
            onClick={() => setTab('history')}
          >
            <History size={15} className="me-1" /> Order &amp; Wallet Receipts ({orders.length})
          </button>
        </div>
      </div>

      {/* Live POS Operational KPI Strip */}
      <div className="row g-3 mb-4">
        <div className="col-6 col-lg-3">
          <div className="cz-kpi-card py-3">
            <div className="small text-muted fw-semibold">Shift Sales Total</div>
            <div className="fs-4 fw-bold text-dark">Rs. {todayRevenue.toLocaleString()}</div>
          </div>
        </div>
        <div className="col-6 col-lg-3">
          <div className="cz-kpi-card py-3" style={{ borderColor: pendingOrders.length ? '#f15b25' : undefined }}>
            <div className="small text-muted fw-semibold">Pending Online Approvals</div>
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
            <div className="small text-muted fw-semibold">Riders Ready</div>
            <div className="fs-4 fw-bold text-success">{availableRiders} / {riders.length} Online</div>
          </div>
        </div>
      </div>

      {/* Restaurant Side Panel: Incoming Online Orders (Accept / Reject with Reason) */}
      {pendingOrders.length > 0 && (
        <div
          className="p-3 rounded-4 mb-4"
          style={{ background: '#fffbeb', border: '2px solid #f15b25' }}
        >
          <div className="d-flex justify-content-between align-items-center mb-2">
            <h6 className="fw-bold mb-0" style={{ color: '#ea580c' }}>
              🔔 Restaurant Side Panel — Incoming Orders Awaiting Accept / Reject ({pendingOrders.length})
            </h6>
          </div>
          <div className="row g-2">
            {pendingOrders.map((o) => {
              const reason = rejectReasons[o.id] || REJECT_REASONS[0];
              return (
                <div className="col-md-6 col-xl-4" key={o.id}>
                  <div className="bg-white p-3 rounded-3 border shadow-sm">
                    <div className="d-flex justify-content-between align-items-center mb-1">
                      <span className="fw-bold">
                        {o.orderNumber}{' '}
                        <span className="badge bg-light text-dark border ms-1">{o.paymentMethod}</span>
                      </span>
                      <span className="fw-bold text-danger">Rs. {o.total.toLocaleString()}</span>
                    </div>
                    <div className="small text-muted mb-2">
                      <strong>{o.customerName}</strong> •{' '}
                      {o.items.map((i) => `${i.quantity}x ${i.menuItem?.name}`).join(', ')}
                    </div>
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
              );
            })}
          </div>
        </div>
      )}

      {/* TAB 1: MODERN POS REGISTER */}
      {tab === 'pos' && (
        <div className="row g-4 align-items-start">
          {/* Left: Fast Search + Category Filter + Menu Grid */}
          <div className="col-lg-7 col-xl-8">
            <div className="bg-white p-3 rounded-4 border shadow-sm mb-3">
              <div className="d-flex flex-wrap gap-2 align-items-center mb-3">
                <div className="cz-search-wrap flex-grow-1">
                  <Search size={16} className="text-muted" />
                  <input
                    className="cz-search-input"
                    placeholder="Quick search POS items (Crown Crust, Bazinga, Wings, Fries)..."
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                  />
                </div>
              </div>

              <div className="d-flex gap-2 overflow-auto pb-1">
                <button
                  type="button"
                  className={`cz-menu-tab py-1 px-3 ${selectedCategory === 'ALL' ? 'active' : ''}`}
                  onClick={() => setSelectedCategory('ALL')}
                >
                  All ({menuItems.filter((m) => m.isAvailable).length})
                </button>
                {categories.map((c) => (
                  <button
                    key={c.id}
                    type="button"
                    className={`cz-menu-tab py-1 px-3 ${selectedCategory === c.name ? 'active' : ''}`}
                    onClick={() => setSelectedCategory(c.name)}
                  >
                    {c.name}
                  </button>
                ))}
              </div>
            </div>

            <div className="row g-3">
              {filteredMenu.map((item) => {
                const qty = getTicketQty(item.id);
                return (
                  <div className="col-6 col-md-4 col-xxl-3" key={item.id}>
                    <div
                      className="cz-product-card p-2 position-relative"
                      style={{
                        cursor: 'pointer',
                        borderColor: qty > 0 ? '#fbd116' : undefined,
                        background: qty > 0 ? '#fffbeb' : undefined,
                      }}
                      onClick={() => addPosItem(item)}
                    >
                      {qty > 0 && (
                        <span
                          className="position-absolute top-0 end-0 m-2 badge rounded-pill"
                          style={{ background: '#f15b25', zIndex: 2 }}
                        >
                          {qty}x
                        </span>
                      )}
                      <img
                        src={item.imageUrl || ''}
                        alt={item.name}
                        referrerPolicy="no-referrer"
                        loading="lazy"
                        className="rounded-3 object-fit-cover mb-2 bg-white"
                        style={{ height: 105, width: '100%' }}
                      />
                      <div className="fw-bold small text-truncate">{item.name}</div>
                      <div className="d-flex justify-content-between align-items-center mt-1">
                        <span className="cz-price-text" style={{ fontSize: '0.9rem' }}>
                          Rs. {item.price.toLocaleString()}
                        </span>
                        <span className="btn btn-sm cz-btn-yellow py-0 px-2">
                          <Plus size={13} /> Add
                        </span>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Right: Full POS Order Register & Wallet Checkout */}
          <div className="col-lg-5 col-xl-4">
            <div className="bg-white p-3 p-md-4 rounded-4 border shadow-sm sticky-top" style={{ top: 120 }}>
              <div className="d-flex justify-content-between align-items-center mb-3 pb-2 border-bottom">
                <h5 className="fw-bold mb-0">Current POS Ticket</h5>
                {posItems.length > 0 && (
                  <button
                    type="button"
                    className="btn btn-link btn-sm text-danger p-0 text-decoration-none fw-semibold"
                    onClick={() => setPosItems([])}
                  >
                    Clear All
                  </button>
                )}
              </div>

              {/* Order Type Toggle */}
              <div className="btn-group btn-group-sm w-100 mb-3">
                {(['DINE_IN', 'TAKEAWAY', 'DELIVERY'] as const).map((ot) => (
                  <button
                    key={ot}
                    type="button"
                    className={`btn fw-bold ${orderType === ot ? 'cz-btn-yellow' : 'btn-outline-dark'}`}
                    onClick={() => setOrderType(ot)}
                  >
                    {ot.replace('_', ' ')}
                  </button>
                ))}
              </div>

              <div className="row g-2 mb-3">
                <div className={orderType === 'DINE_IN' ? 'col-8' : 'col-6'}>
                  <input
                    className="form-control form-control-sm"
                    placeholder="Customer Name"
                    value={customerName}
                    onChange={(e) => setCustomerName(e.target.value)}
                  />
                </div>
                {orderType === 'DINE_IN' ? (
                  <div className="col-4">
                    <input
                      className="form-control form-control-sm"
                      placeholder="Table #"
                      value={tableNumber}
                      onChange={(e) => setTableNumber(e.target.value)}
                    />
                  </div>
                ) : (
                  <div className="col-6">
                    <input
                      className="form-control form-control-sm"
                      placeholder="Phone (03XX-...)"
                      value={customerPhone}
                      onChange={(e) => setCustomerPhone(e.target.value)}
                    />
                  </div>
                )}
              </div>

              {/* Ticket Lines with - / + / Delete */}
              <div
                className="d-flex flex-column gap-2 mb-3"
                style={{ maxHeight: 220, overflowY: 'auto' }}
              >
                {posItems.length === 0 ? (
                  <div className="text-center text-muted small py-4 bg-light rounded-3 border">
                    Tap menu items on the left to build a POS ticket.
                  </div>
                ) : (
                  posItems.map((p) => (
                    <div
                      key={p.menuItem.id}
                      className="d-flex align-items-center justify-content-between gap-2 p-2 rounded-3 bg-light border small"
                    >
                      <div className="min-w-0 flex-grow-1">
                        <div className="fw-bold text-truncate">{p.menuItem.name}</div>
                        <div className="text-muted">
                          Rs. {p.menuItem.price} × {p.quantity} ={' '}
                          <strong className="text-danger">
                            Rs. {(p.menuItem.price * p.quantity).toLocaleString()}
                          </strong>
                        </div>
                      </div>
                      <div className="d-flex align-items-center gap-1">
                        <button
                          type="button"
                          className="btn btn-sm btn-outline-dark p-1 rounded-2"
                          onClick={() => updatePosQty(p.menuItem.id, -1)}
                        >
                          <Minus size={12} />
                        </button>
                        <span className="fw-bold px-1">{p.quantity}</span>
                        <button
                          type="button"
                          className="btn btn-sm cz-btn-yellow p-1 rounded-2"
                          onClick={() => updatePosQty(p.menuItem.id, 1)}
                        >
                          <Plus size={12} />
                        </button>
                        <button
                          type="button"
                          className="btn btn-sm text-danger p-1"
                          onClick={() => removePosItem(p.menuItem.id)}
                        >
                          <Trash2 size={14} />
                        </button>
                      </div>
                    </div>
                  ))
                )}
              </div>

              {/* Discount & GST Controls */}
              <div className="row g-2 align-items-center mb-3 small">
                <div className="col-6">
                  <label className="text-muted fw-semibold mb-1 d-block">Discount</label>
                  <select
                    className="form-select form-select-sm"
                    value={discountPercent}
                    onChange={(e) => setDiscountPercent(Number(e.target.value))}
                  >
                    <option value={0}>No Discount (0%)</option>
                    <option value={10}>Staff / Loyalty (10%)</option>
                    <option value={20}>PIZZA20 Promo (20%)</option>
                  </select>
                </div>
                <div className="col-6 pt-3">
                  <label className="form-check d-flex align-items-center gap-2 mb-0 cursor-pointer">
                    <input
                      type="checkbox"
                      className="form-check-input mt-0"
                      checked={applyGst}
                      onChange={(e) => setApplyGst(e.target.checked)}
                    />
                    <span className="fw-semibold">Include 16% GST</span>
                  </label>
                </div>
              </div>

              {/* Payment Method Selector: Cash, Stripe, JazzCash, EasyPaisa with Branded Emblems */}
              <div className="mb-3">
                <label className="small fw-bold mb-2 d-block">Payment Method</label>
                <div className="row g-2">
                  <div className="col-6">
                    <button
                      type="button"
                      onClick={() => setPaymentMethod('CASH')}
                      className="btn btn-sm w-100 py-2 px-2 d-flex align-items-center justify-content-center gap-2 fw-bold rounded-3"
                      style={{
                        height: 52,
                        background: paymentMethod === 'CASH' ? '#111827' : '#ffffff',
                        color: paymentMethod === 'CASH' ? '#fbd116' : '#111827',
                        border: paymentMethod === 'CASH' ? '2px solid #fbd116' : '1.5px solid #e5e7eb',
                        boxShadow: paymentMethod === 'CASH' ? '0 4px 10px rgba(17,24,39,0.18)' : 'none',
                      }}
                    >
                      <Banknote size={20} />
                      <span>Cash</span>
                    </button>
                  </div>
                  <div className="col-6">
                    <button
                      type="button"
                      onClick={() => setPaymentMethod('CARD')}
                      className="btn btn-sm w-100 py-2 px-2 d-flex align-items-center justify-content-center gap-2 fw-bold rounded-3"
                      style={{
                        height: 52,
                        background: paymentMethod === 'CARD' ? '#f5f3ff' : '#ffffff',
                        color: '#4f46e5',
                        border: paymentMethod === 'CARD' ? '2px solid #635bff' : '1.5px solid #e5e7eb',
                        boxShadow: paymentMethod === 'CARD' ? '0 4px 12px rgba(99,91,255,0.22)' : 'none',
                      }}
                    >
                      <img
                        src="/logos/stripe.png"
                        alt="Stripe"
                        style={{ height: 30, width: 30, objectFit: 'contain' }}
                      />
                      <span>Card / Stripe</span>
                    </button>
                  </div>
                  <div className="col-6">
                    <button
                      type="button"
                      onClick={() => setPaymentMethod('JAZZCASH')}
                      className="btn btn-sm w-100 py-1 px-2 d-flex align-items-center justify-content-center rounded-3"
                      style={{
                        height: 52,
                        background: paymentMethod === 'JAZZCASH' ? '#fff5f5' : '#ffffff',
                        border: paymentMethod === 'JAZZCASH' ? '2px solid #c8102e' : '1.5px solid #e5e7eb',
                        boxShadow: paymentMethod === 'JAZZCASH' ? '0 4px 12px rgba(200,16,46,0.22)' : 'none',
                      }}
                      title="Pay via JazzCash"
                    >
                      <img
                        src="/logos/jazzcash.png"
                        alt="JazzCash"
                        style={{ height: 38, maxWidth: '100%', objectFit: 'contain' }}
                      />
                    </button>
                  </div>
                  <div className="col-6">
                    <button
                      type="button"
                      onClick={() => setPaymentMethod('EASYPAISA')}
                      className="btn btn-sm w-100 py-1 px-2 d-flex align-items-center justify-content-center rounded-3"
                      style={{
                        height: 52,
                        background: paymentMethod === 'EASYPAISA' ? '#f0fdf4' : '#ffffff',
                        border: paymentMethod === 'EASYPAISA' ? '2px solid #00a859' : '1.5px solid #e5e7eb',
                        boxShadow: paymentMethod === 'EASYPAISA' ? '0 4px 12px rgba(0,168,89,0.22)' : 'none',
                      }}
                      title="Pay via Easypaisa"
                    >
                      <img
                        src="/logos/easypaisa.png"
                        alt="Easypaisa"
                        style={{ height: 38, maxWidth: '100%', objectFit: 'contain' }}
                      />
                    </button>
                  </div>
                </div>
              </div>

              {/* Cash Change Calculator */}
              {paymentMethod === 'CASH' && posTotal > 0 && (
                <div className="p-2 rounded-3 bg-light border mb-3 small">
                  <div className="row g-2 align-items-center">
                    <div className="col-6">
                      <label className="text-muted fw-semibold">Cash Received (Rs.)</label>
                      <input
                        type="number"
                        className="form-control form-control-sm fw-bold"
                        placeholder={String(posTotal)}
                        value={cashReceived}
                        onChange={(e) => setCashReceived(e.target.value)}
                      />
                    </div>
                    <div className="col-6 text-end">
                      <div className="text-muted fw-semibold">Change Due</div>
                      <div className="fs-6 fw-bold text-success">
                        Rs. {changeDue.toLocaleString()}
                      </div>
                    </div>
                  </div>
                </div>
              )}

              <input
                className="form-control form-control-sm mb-3"
                placeholder="Kitchen notes (e.g. extra spicy, no olives)..."
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
              />

              {/* Totals Breakdown */}
              <div className="border-top pt-2 mb-3 small">
                <div className="d-flex justify-content-between">
                  <span className="text-muted">Subtotal</span>
                  <span>Rs. {posSubtotal.toLocaleString()}</span>
                </div>
                {posDiscount > 0 && (
                  <div className="d-flex justify-content-between text-success fw-semibold">
                    <span>Discount ({discountPercent}%)</span>
                    <span>- Rs. {posDiscount.toLocaleString()}</span>
                  </div>
                )}
                {posTax > 0 && (
                  <div className="d-flex justify-content-between">
                    <span className="text-muted">GST (16%)</span>
                    <span>Rs. {posTax.toLocaleString()}</span>
                  </div>
                )}
                <div className="d-flex justify-content-between fs-5 fw-bold mt-1">
                  <span>Grand Total</span>
                  <span style={{ color: '#ea580c' }}>Rs. {posTotal.toLocaleString()}</span>
                </div>
              </div>

              <button
                type="button"
                disabled={posItems.length === 0}
                onClick={handlePosSubmit}
                className="btn w-100 py-2 fw-bold text-white"
                style={{
                  background:
                    paymentMethod === 'JAZZCASH'
                      ? '#c8102e'
                      : paymentMethod === 'EASYPAISA'
                      ? '#00a859'
                      : '#f15b25',
                  borderRadius: 10,
                }}
              >
                {paymentMethod === 'JAZZCASH'
                  ? `Pay via JazzCash • Rs. ${posTotal.toLocaleString()}`
                  : paymentMethod === 'EASYPAISA'
                  ? `Pay via Easypaisa • Rs. ${posTotal.toLocaleString()}`
                  : `Complete POS Order & Print Receipt • Rs. ${posTotal.toLocaleString()}`}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* TAB 2: KITCHEN DISPLAY & RIDER DISPATCH */}
      {tab === 'kitchen' && (
        <div className="row g-3">
          {kitchenCols.map((col) => {
            const colOrders = orders.filter((o) => o.status === col.status);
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
                          <span
                            className={`badge ${
                              o.paymentStatus === 'PAID' ? 'bg-success' : 'bg-secondary'
                            }`}
                          >
                            {o.paymentStatus}
                          </span>
                        </div>
                        {o.transactionReference && (
                          <div className="text-muted mb-1" style={{ fontSize: '0.72rem' }}>
                            Ref: <strong>{o.transactionReference}</strong>
                          </div>
                        )}
                        <div className="text-dark mb-2">
                          {o.items.map((i) => `${i.quantity}x ${i.menuItem?.name}`).join(', ')}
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
      )}

      {/* TAB 3: ORDER & WALLET RECEIPT LOG */}
      {tab === 'history' && (
        <div className="bg-white rounded-4 border shadow-sm p-3">
          <h5 className="fw-bold mb-3">POS &amp; Online Transaction History</h5>
          <div className="table-responsive">
            <table className="table table-sm align-middle mb-0">
              <thead>
                <tr>
                  <th>Order #</th>
                  <th>Customer / Type</th>
                  <th>Payment &amp; Tx Ref</th>
                  <th>Status</th>
                  <th className="text-end">Total</th>
                  <th className="text-end">Receipt</th>
                </tr>
              </thead>
              <tbody>
                {orders.map((o) => (
                  <tr key={o.id}>
                    <td className="fw-bold">{o.orderNumber}</td>
                    <td className="small">
                      <div className="fw-semibold">{o.customerName}</div>
                      <div className="text-muted">{o.orderType || o.source}</div>
                    </td>
                    <td className="small">
                      <span
                        className="badge me-1"
                        style={{
                          background:
                            o.paymentMethod === 'JAZZCASH'
                              ? '#c8102e'
                              : o.paymentMethod === 'EASYPAISA'
                              ? '#00a859'
                              : '#111827',
                          color: o.paymentMethod === 'JAZZCASH' ? '#fbd116' : '#fff',
                        }}
                      >
                        {o.paymentMethod}
                      </span>
                      <span className={`badge ${o.paymentStatus === 'PAID' ? 'bg-success' : 'bg-secondary'}`}>
                        {o.paymentStatus}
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
                    <td className="text-end fw-bold text-danger">Rs. {o.total.toLocaleString()}</td>
                    <td className="text-end">
                      <button
                        type="button"
                        className="btn btn-sm btn-outline-dark py-0 px-2"
                        onClick={() => {
                          setReceiptCashGiven(undefined);
                          setReceiptOrder(o);
                        }}
                      >
                        <Printer size={13} className="me-1" /> Receipt
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Branded JazzCash / EasyPaisa Wallet Checkout Modal */}
      <WalletPaymentModal
        open={walletModal !== null}
        provider={walletModal || 'JAZZCASH'}
        amount={posTotal}
        orderLabel={`POS ${orderType.replace('_', ' ')} • ${posItems.length} item(s)`}
        onClose={() => setWalletModal(null)}
        onSuccess={async (receipt) => {
          setWalletModal(null);
          await finalizeOrder(receipt);
        }}
      />

      {/* Printable POS Thermal Receipt */}
      <ThermalReceiptModal
        order={receiptOrder}
        cashReceived={receiptCashGiven}
        onClose={() => setReceiptOrder(null)}
      />
    </div>
  );
};
