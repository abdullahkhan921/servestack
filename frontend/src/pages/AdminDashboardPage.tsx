import React, { useState } from 'react';
import {
  AlertTriangle,
  BarChart3,
  Calendar,
  Package,
  Plus,
  RefreshCw,
  Search,
  Tag,
  Trash2,
  TrendingDown,
  TrendingUp,
  Users,
  UtensilsCrossed,
} from 'lucide-react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Legend,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { useApp } from '../context/AppContext';
import { UserRole } from '../types';

const GRAPH_DATA = {
  week: [
    { label: 'Mon', sales: 18400, expenses: 4100 },
    { label: 'Tue', sales: 21200, expenses: 3800 },
    { label: 'Wed', sales: 19600, expenses: 4500 },
    { label: 'Thu', sales: 24800, expenses: 5200 },
    { label: 'Fri', sales: 32500, expenses: 6100 },
    { label: 'Sat', sales: 38900, expenses: 7400 },
    { label: 'Sun', sales: 35200, expenses: 6800 },
  ],
  month: [
    { label: 'Week 1', sales: 142000, expenses: 34000 },
    { label: 'Week 2', sales: 168500, expenses: 39200 },
    { label: 'Week 3', sales: 181200, expenses: 41000 },
    { label: 'Week 4', sales: 195800, expenses: 44500 },
  ],
  year: [
    { label: 'Q1', sales: 1420000, expenses: 380000 },
    { label: 'Q2', sales: 1760000, expenses: 445000 },
    { label: 'Q3', sales: 1980000, expenses: 490000 },
    { label: 'Q4', sales: 2290000, expenses: 540000 },
  ],
};

type AdminTab = 'analytics' | 'inventory' | 'menu' | 'suppliers' | 'users';

export const AdminDashboardPage: React.FC = () => {
  const {
    orders,
    expenses,
    inventory,
    purchases,
    menuItems,
    categories,
    suppliers,
    promotions,
    users,
    addInventoryItem,
    adjustStock,
    runAutoReorderSweep,
    addManualPurchase,
    receivePurchase,
    addExpense,
    addCategory,
    deleteCategory,
    addMenuItem,
    updateMenuItem,
    toggleMenuItemAvailability,
    addSupplier,
    toggleSupplierActive,
    addPromotion,
    togglePromotionActive,
    addUserAccount,
    updateUserRole,
    toggleUserActive,
  } = useApp();

  const [tab, setTab] = useState<AdminTab>('analytics');
  const [period, setPeriod] = useState<'week' | 'month' | 'year'>('week');

  // Date-range filter for FR-12
  const todayStr = new Date().toISOString().slice(0, 10);
  const monthAgoStr = new Date(Date.now() - 30 * 86400000).toISOString().slice(0, 10);
  const [fromDate, setFromDate] = useState(monthAgoStr);
  const [toDate, setToDate] = useState(todayStr);

  // Inventory + Manual Purchase form state
  const [invName, setInvName] = useState('');
  const [invUnit, setInvUnit] = useState('kg');
  const [invQty, setInvQty] = useState('10');
  const [invCost, setInvCost] = useState('450');
  const [purSupplierId, setPurSupplierId] = useState(suppliers[0]?.id || 1);
  const [purItemId, setPurItemId] = useState(inventory[0]?.id || 1);
  const [purQty, setPurQty] = useState('10');
  const [purUnitCost, setPurUnitCost] = useState('600');

  // Menu & Categories state
  const [catName, setCatName] = useState('');
  const [catDesc, setCatDesc] = useState('');
  const [newName, setNewName] = useState('');
  const [newDesc, setNewDesc] = useState('');
  const [newPrice, setNewPrice] = useState('');
  const [newImageUrl, setNewImageUrl] = useState('');
  const [newCatId, setNewCatId] = useState(categories[0]?.id || 1);
  const [editingItemId, setEditingItemId] = useState<number | null>(null);
  const [editName, setEditName] = useState('');
  const [editDesc, setEditDesc] = useState('');
  const [editPrice, setEditPrice] = useState('');
  const [editCatId, setEditCatId] = useState<number>(1);
  const [editImageUrl, setEditImageUrl] = useState('');

  // Suppliers & Expenses state
  const [supplierSearch, setSupplierSearch] = useState('');
  const [supName, setSupName] = useState('');
  const [supPhone, setSupPhone] = useState('');
  const [supEmail, setSupEmail] = useState('');
  const [expCat, setExpCat] = useState('Utilities');
  const [expAmt, setExpAmt] = useState('');
  const [expDesc, setExpDesc] = useState('');

  // Users & Promotions state
  const [uName, setUName] = useState('');
  const [uEmail, setUEmail] = useState('');
  const [uPass, setUPass] = useState('Pass123!');
  const [uRole, setURole] = useState<UserRole>('STAFF');
  const [promoTitle, setPromoTitle] = useState('');
  const [promoCode, setPromoCode] = useState('');
  const [promoType, setPromoType] = useState<'PERCENTAGE' | 'FIXED'>('PERCENTAGE');
  const [promoVal, setPromoVal] = useState('15');
  const [promoMin, setPromoMin] = useState('500');
  const [promoEnd, setPromoEnd] = useState('2027-01-01');

  // Date-range filtering for FR-12
  const startMs = new Date(`${fromDate}T00:00:00`).getTime();
  const endMs = new Date(`${toDate}T23:59:59`).getTime();

  const rangeOrders = orders.filter((o) => {
    const t = new Date(o.createdAt).getTime();
    return t >= startMs && t <= endMs;
  });

  const validOrders = rangeOrders.filter(
    (o) => o.status !== 'CANCELLED' && o.status !== 'REJECTED',
  );

  const rangeExpenses = expenses.filter((e) => {
    const t = new Date(e.expenseDate).getTime();
    return t >= startMs && t <= endMs;
  });

  const totalSales = validOrders.reduce((s, o) => s + o.total, 0);
  const totalExpenses = rangeExpenses.reduce((s, e) => s + e.amount, 0);
  const netProfit = totalSales - totalExpenses;
  const lowStockItems = inventory.filter((i) => i.quantityOnHand < i.reorderLevel);

  const productMap = new Map<number, { name: string; units: number; revenue: number }>();
  for (const m of menuItems) productMap.set(m.id, { name: m.name, units: 0, revenue: 0 });
  for (const o of validOrders) {
    for (const line of o.items) {
      const entry = productMap.get(line.menuItemId);
      if (entry) {
        entry.units += line.quantity;
        entry.revenue += line.lineTotal;
      }
    }
  }
  const ranked = Array.from(productMap.values());
  const mostSelling = [...ranked].sort((a, b) => b.units - a.units || b.revenue - a.revenue).slice(0, 5);
  const worstSelling = [...ranked].sort((a, b) => a.units - b.units || a.revenue - b.revenue).slice(0, 5);

  const filteredSuppliers = suppliers.filter(
    (s) =>
      !supplierSearch.trim() ||
      s.name.toLowerCase().includes(supplierSearch.toLowerCase()) ||
      s.phone.toLowerCase().includes(supplierSearch.toLowerCase()) ||
      (s.email || '').toLowerCase().includes(supplierSearch.toLowerCase()),
  );

  return (
    <div className="container-xl py-4">
      <div className="d-flex flex-wrap justify-content-between align-items-center gap-3 mb-4">
        <div className="cz-section-heading mb-0">
          <h3 className="fw-bold mb-0">Manager Dashboard — Revenue Figures, Menu Editor &amp; Full CRUD</h3>
        </div>
        <div className="d-flex flex-wrap gap-1">
          <button
            className={`btn btn-sm fw-bold ${tab === 'analytics' ? 'cz-btn-yellow' : 'btn-outline-dark'}`}
            onClick={() => setTab('analytics')}
          >
            <BarChart3 size={15} className="me-1" /> Reports & Graphs
          </button>
          <button
            className={`btn btn-sm fw-bold ${tab === 'inventory' ? 'cz-btn-yellow' : 'btn-outline-dark'}`}
            onClick={() => setTab('inventory')}
          >
            <Package size={15} className="me-1" /> Inventory & Purchases ({lowStockItems.length} Low)
          </button>
          <button
            className={`btn btn-sm fw-bold ${tab === 'menu' ? 'cz-btn-yellow' : 'btn-outline-dark'}`}
            onClick={() => setTab('menu')}
          >
            <UtensilsCrossed size={15} className="me-1" /> Menu & Categories
          </button>
          <button
            className={`btn btn-sm fw-bold ${tab === 'suppliers' ? 'cz-btn-yellow' : 'btn-outline-dark'}`}
            onClick={() => setTab('suppliers')}
          >
            <Tag size={15} className="me-1" /> Suppliers & Expenses
          </button>
          <button
            className={`btn btn-sm fw-bold ${tab === 'users' ? 'cz-btn-yellow' : 'btn-outline-dark'}`}
            onClick={() => setTab('users')}
          >
            <Users size={15} className="me-1" /> Users & Promotions
          </button>
        </div>
      </div>

      {/* KPI Strip */}
      <div className="row g-3 mb-4">
        <div className="col-6 col-lg-3">
          <div className="cz-kpi-card">
            <div className="small text-muted fw-semibold">Sales (Selected Dates)</div>
            <div className="fs-4 fw-bold text-dark">Rs. {totalSales.toLocaleString()}</div>
            <div className="small text-success fw-semibold">{validOrders.length} valid orders</div>
          </div>
        </div>
        <div className="col-6 col-lg-3">
          <div className="cz-kpi-card">
            <div className="small text-muted fw-semibold">Expenses (Selected Dates)</div>
            <div className="fs-4 fw-bold text-danger">Rs. {totalExpenses.toLocaleString()}</div>
            <div className="small text-muted">{rangeExpenses.length} expense records</div>
          </div>
        </div>
        <div className="col-6 col-lg-3">
          <div className="cz-kpi-card" style={{ borderColor: '#ffcb05', background: '#fffdf2' }}>
            <div className="small text-muted fw-semibold">Estimated Net Profit</div>
            <div className="fs-4 fw-bold text-success">Rs. {netProfit.toLocaleString()}</div>
            <div className="small text-muted">Excludes cancelled/rejected</div>
          </div>
        </div>
        <div className="col-6 col-lg-3">
          <div className="cz-kpi-card">
            <div className="small text-muted fw-semibold">Low Stock Alerts (&lt; 5)</div>
            <div className="fs-4 fw-bold text-danger">{lowStockItems.length} Items</div>
            <div className="small text-warning fw-bold">Auto-reorder active</div>
          </div>
        </div>
      </div>

      {/* TAB 1: ANALYTICS & DATE-RANGE REPORTS (FR-12 + Sir #5) */}
      {tab === 'analytics' && (
        <>
          <div className="cz-kpi-card mb-3 d-flex flex-wrap align-items-center justify-content-between gap-2">
            <div className="d-flex align-items-center gap-2 fw-bold small">
              <Calendar size={16} className="text-warning" /> Report Date Range Filter (FR-12):
            </div>
            <div className="d-flex flex-wrap align-items-center gap-2">
              <label className="small text-muted mb-0">From:</label>
              <input
                type="date"
                className="form-control form-control-sm"
                style={{ width: 155 }}
                value={fromDate}
                onChange={(e) => setFromDate(e.target.value)}
              />
              <label className="small text-muted mb-0">To:</label>
              <input
                type="date"
                className="form-control form-control-sm"
                style={{ width: 155 }}
                value={toDate}
                onChange={(e) => setToDate(e.target.value)}
              />
            </div>
          </div>

          <div className="cz-kpi-card mb-4">
            <div className="d-flex flex-wrap justify-content-between align-items-center mb-3 gap-2">
              <h5 className="fw-bold mb-0">Sales vs. Expenses Analysis ({period.toUpperCase()})</h5>
              <div className="btn-group btn-group-sm">
                {(['week', 'month', 'year'] as const).map((p) => (
                  <button
                    key={p}
                    className={`btn fw-bold text-capitalize ${period === p ? 'btn-dark text-warning' : 'btn-outline-dark'}`}
                    onClick={() => setPeriod(p)}
                  >
                    {p}ly
                  </button>
                ))}
              </div>
            </div>
            <div style={{ width: '100%', height: 300 }}>
              <ResponsiveContainer>
                <BarChart data={GRAPH_DATA[period]}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="label" />
                  <YAxis />
                  <Tooltip />
                  <Legend />
                  <Bar dataKey="sales" name="Sales (Rs.)" fill="#ffcb05" radius={[6, 6, 0, 0]} />
                  <Bar dataKey="expenses" name="Expenses (Rs.)" fill="#f15b25" radius={[6, 6, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          <div className="row g-4">
            <div className="col-md-6">
              <div className="cz-kpi-card h-100">
                <h6 className="fw-bold mb-3 d-flex align-items-center gap-2 text-success">
                  <TrendingUp size={18} /> Most-Selling Products
                </h6>
                <table className="table table-sm mb-0">
                  <thead>
                    <tr>
                      <th>Item</th>
                      <th className="text-end">Units Sold</th>
                      <th className="text-end">Revenue</th>
                    </tr>
                  </thead>
                  <tbody>
                    {mostSelling.map((p) => (
                      <tr key={p.name}>
                        <td className="fw-semibold">{p.name}</td>
                        <td className="text-end">{p.units}</td>
                        <td className="text-end fw-bold text-success">Rs. {p.revenue.toLocaleString()}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
            <div className="col-md-6">
              <div className="cz-kpi-card h-100">
                <h6 className="fw-bold mb-3 d-flex align-items-center gap-2 text-danger">
                  <TrendingDown size={18} /> Worst-Selling Products
                </h6>
                <table className="table table-sm mb-0">
                  <thead>
                    <tr>
                      <th>Item</th>
                      <th className="text-end">Units Sold</th>
                      <th className="text-end">Revenue</th>
                    </tr>
                  </thead>
                  <tbody>
                    {worstSelling.map((p) => (
                      <tr key={p.name}>
                        <td className="fw-semibold">{p.name}</td>
                        <td className="text-end">{p.units}</td>
                        <td className="text-end text-muted">Rs. {p.revenue.toLocaleString()}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>

          {/* Read-Only Order Revenue Figures (Manager views figures only; Kitchen handles Accept/Reject) */}
          <div className="cz-kpi-card mt-4">
            <div className="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-3">
              <div>
                <h6 className="fw-bold mb-0">Order Revenue Figures (Read-Only Summary)</h6>
                <div className="small text-muted">
                  Managers monitor financial revenue figures only — order acceptance &amp; cooking are handled exclusively in the Kitchen Portal
                </div>
              </div>
              <span className="badge bg-dark text-warning">
                {rangeOrders.length} Order{rangeOrders.length !== 1 ? 's' : ''} in Selected Range
              </span>
            </div>
            <div className="table-responsive">
              <table className="table table-sm align-middle mb-0">
                <thead>
                  <tr>
                    <th>Order #</th>
                    <th>Date</th>
                    <th>Payment</th>
                    <th>Order Status</th>
                    <th className="text-end">Revenue</th>
                  </tr>
                </thead>
                <tbody>
                  {rangeOrders.map((o) => (
                    <tr key={o.id}>
                      <td className="fw-bold">{o.orderNumber}</td>
                      <td className="small text-muted">{new Date(o.createdAt).toLocaleDateString()}</td>
                      <td className="small">
                        <span className="badge bg-dark text-warning me-1">{o.paymentMethod}</span>
                        <span className={`badge ${o.paymentStatus === 'PAID' ? 'bg-success' : 'bg-secondary'}`}>
                          {o.paymentStatus}
                        </span>
                      </td>
                      <td>
                        <span className="badge bg-light text-dark border">{o.status}</span>
                      </td>
                      <td className="text-end fw-bold text-success">
                        {o.status === 'REJECTED' || o.status === 'CANCELLED' ? (
                          <span className="text-muted text-decoration-line-through">
                            Rs. {o.total.toLocaleString()}
                          </span>
                        ) : (
                          `Rs. ${o.total.toLocaleString()}`
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </>
      )}

      {/* TAB 2: INVENTORY, AUTO-REORDER (<5) & MANUAL PURCHASES (FR-08, FR-10, Sir #2) */}
      {tab === 'inventory' && (
        <div className="row g-4">
          <div className="col-lg-7">
            <div className="cz-kpi-card mb-3">
              <div className="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-3">
                <h5 className="fw-bold mb-0">
                  Ingredient Stock (Auto-Reorder when <span className="text-nowrap">Qty &lt; 5</span>)
                </h5>
                <button className="btn btn-sm cz-btn-orange text-nowrap" onClick={() => runAutoReorderSweep()}>
                  <RefreshCw size={14} className="me-1" /> Run Auto-Reorder Sweep
                </button>
              </div>
              <div className="table-responsive">
                <table className="table table-sm align-middle">
                  <thead>
                    <tr>
                      <th>Ingredient</th>
                      <th>Stock</th>
                      <th>Status</th>
                      <th className="text-end">Adjust</th>
                    </tr>
                  </thead>
                  <tbody>
                    {inventory.map((inv) => {
                      const low = inv.quantityOnHand < inv.reorderLevel;
                      return (
                        <tr key={inv.id}>
                          <td>
                            <div className="fw-bold">{inv.name}</div>
                            <div className="small text-muted">{inv.preferredSupplier?.name}</div>
                          </td>
                          <td className="fw-bold">
                            {inv.quantityOnHand} {inv.unit}
                          </td>
                          <td>
                            {low ? (
                              <span className="badge bg-danger">
                                <AlertTriangle size={11} className="me-1" /> Low (&lt;{inv.reorderLevel})
                              </span>
                            ) : (
                              <span className="badge bg-success">In Stock</span>
                            )}
                          </td>
                          <td className="text-end text-nowrap">
                            <div className="d-inline-flex gap-1">
                              <button
                                className="btn btn-sm btn-outline-danger py-0 px-2"
                                onClick={() => adjustStock(inv.id, -1)}
                              >
                                -1
                              </button>
                              <button
                                className="btn btn-sm cz-btn-yellow py-0 px-2"
                                onClick={() => adjustStock(inv.id, 5)}
                              >
                                +5
                              </button>
                            </div>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>

            <div className="cz-kpi-card">
              <h6 className="fw-bold mb-2">Add New Inventory Item (FR-08)</h6>
              <form
                className="row g-2"
                onSubmit={async (e) => {
                  e.preventDefault();
                  if (!invName.trim()) return;
                  await addInventoryItem({
                    name: invName,
                    category: 'Kitchen',
                    quantityOnHand: Number(invQty),
                    unit: invUnit,
                    reorderLevel: 5,
                    unitCost: Number(invCost),
                    preferredSupplierId: suppliers[0]?.id,
                  });
                  setInvName('');
                }}
              >
                <div className="col-sm-4">
                  <input className="form-control form-control-sm" placeholder="Ingredient name" value={invName} onChange={(e) => setInvName(e.target.value)} required />
                </div>
                <div className="col-sm-2">
                  <input type="number" className="form-control form-control-sm" placeholder="Qty" value={invQty} onChange={(e) => setInvQty(e.target.value)} required />
                </div>
                <div className="col-sm-2">
                  <input className="form-control form-control-sm" placeholder="Unit" value={invUnit} onChange={(e) => setInvUnit(e.target.value)} required />
                </div>
                <div className="col-sm-2">
                  <input type="number" className="form-control form-control-sm" placeholder="Cost" value={invCost} onChange={(e) => setInvCost(e.target.value)} required />
                </div>
                <div className="col-sm-2">
                  <button className="btn btn-sm cz-btn-yellow w-100">Add</button>
                </div>
              </form>
            </div>
          </div>

          <div className="col-lg-5">
            <div className="cz-kpi-card mb-3">
              <h6 className="fw-bold mb-2">Record Manual Supplier Purchase (FR-10)</h6>
              <form
                className="d-flex flex-column gap-2"
                onSubmit={async (e) => {
                  e.preventDefault();
                  await addManualPurchase({
                    supplierId: Number(purSupplierId),
                    inventoryItemId: Number(purItemId),
                    quantity: Number(purQty),
                    unitCost: Number(purUnitCost),
                  });
                }}
              >
                <select className="form-select form-select-sm" value={purSupplierId} onChange={(e) => setPurSupplierId(Number(e.target.value))}>
                  {suppliers.filter((s) => s.isActive).map((s) => (
                    <option key={s.id} value={s.id}>{s.name}</option>
                  ))}
                </select>
                <select className="form-select form-select-sm" value={purItemId} onChange={(e) => setPurItemId(Number(e.target.value))}>
                  {inventory.map((i) => (
                    <option key={i.id} value={i.id}>{i.name} ({i.unit})</option>
                  ))}
                </select>
                <div className="row g-2">
                  <div className="col-6">
                    <input type="number" className="form-control form-control-sm" placeholder="Quantity" value={purQty} onChange={(e) => setPurQty(e.target.value)} required />
                  </div>
                  <div className="col-6">
                    <input type="number" className="form-control form-control-sm" placeholder="Unit Cost (Rs.)" value={purUnitCost} onChange={(e) => setPurUnitCost(e.target.value)} required />
                  </div>
                </div>
                <button className="btn btn-sm cz-btn-orange fw-bold">
                  Record Purchase & Add Stock
                </button>
              </form>
            </div>

            <div className="cz-kpi-card">
              <h6 className="fw-bold mb-3">Auto-Generated & Recent Purchases</h6>
              <div className="d-flex flex-column gap-2">
                {purchases.map((p) => (
                  <div key={p.id} className="p-2 px-3 rounded-3 border bg-light small">
                    <div className="d-flex justify-content-between fw-bold mb-1">
                      <span>{p.supplier?.name || 'Supplier'}</span>
                      <span className={`badge ${p.status === 'RECEIVED' ? 'bg-success' : 'bg-warning text-dark'}`}>
                        {p.status}
                      </span>
                    </div>
                    <div className="text-muted mb-2">{p.notes}</div>
                    <div className="d-flex justify-content-between align-items-center">
                      <strong>Rs. {p.totalCost.toLocaleString()}</strong>
                      {p.status !== 'RECEIVED' && (
                        <button className="btn btn-sm btn-success fw-bold py-0" onClick={() => receivePurchase(p.id)}>
                          Receive Stock
                        </button>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* TAB 3: MENU ITEMS & CATEGORIES CRUD (FR-06, FR-07) */}
      {tab === 'menu' && (
        <div className="row g-4">
          <div className="col-lg-4">
            <div className="cz-kpi-card mb-3">
              <h6 className="fw-bold mb-2">Add Category (FR-07)</h6>
              <form
                className="d-flex flex-column gap-2 mb-3"
                onSubmit={async (e) => {
                  e.preventDefault();
                  if (!catName.trim()) return;
                  await addCategory({ name: catName, description: catDesc });
                  setCatName('');
                  setCatDesc('');
                }}
              >
                <input className="form-control form-control-sm" placeholder="Category name (e.g. Desserts)" value={catName} onChange={(e) => setCatName(e.target.value)} required />
                <input className="form-control form-control-sm" placeholder="Description" value={catDesc} onChange={(e) => setCatDesc(e.target.value)} />
                <button className="btn btn-sm cz-btn-yellow fw-bold">
                  <Plus size={14} className="me-1" /> Create Category
                </button>
              </form>
              <div className="d-flex flex-column gap-1">
                {categories.map((c) => (
                  <div key={c.id} className="d-flex justify-content-between align-items-center border-bottom py-1 small">
                    <span className="fw-semibold">{c.name}</span>
                    <button
                      className="btn btn-sm btn-link text-danger p-0"
                      onClick={() => deleteCategory(c.id)}
                      title="Remove category (blocked if items exist)"
                    >
                      <Trash2 size={14} />
                    </button>
                  </div>
                ))}
              </div>
            </div>

            <div className="cz-kpi-card">
              <h6 className="fw-bold mb-2">Add Menu Item (FR-06)</h6>
              <form
                onSubmit={async (e) => {
                  e.preventDefault();
                  if (!newName || !newPrice) return;
                  await addMenuItem({
                    categoryId: Number(newCatId),
                    name: newName,
                    description: newDesc || 'Freshly prepared ServeStack signature special.',
                    price: Number(newPrice),
                    imageUrl: newImageUrl.trim() || undefined,
                  });
                  setNewName('');
                  setNewDesc('');
                  setNewPrice('');
                  setNewImageUrl('');
                }}
                className="d-flex flex-column gap-2"
              >
                <select className="form-select form-select-sm" value={newCatId} onChange={(e) => setNewCatId(Number(e.target.value))}>
                  {categories.map((c) => (
                    <option key={c.id} value={c.id}>{c.name}</option>
                  ))}
                </select>
                <input className="form-control form-control-sm" placeholder="Item Name (e.g. Malai Boti Pizza)" value={newName} onChange={(e) => setNewName(e.target.value)} required />
                <input className="form-control form-control-sm" placeholder="Short description" value={newDesc} onChange={(e) => setNewDesc(e.target.value)} />
                <input type="number" className="form-control form-control-sm" placeholder="Price (Rs.)" value={newPrice} onChange={(e) => setNewPrice(e.target.value)} required />
                <input className="form-control form-control-sm" placeholder="Image URL (optional)" value={newImageUrl} onChange={(e) => setNewImageUrl(e.target.value)} />
                <button className="btn cz-btn-orange btn-sm fw-bold">
                  <Plus size={14} className="me-1" /> Add Menu Item
                </button>
              </form>
            </div>
          </div>

          <div className="col-lg-8">
            <div className="cz-kpi-card">
              <h5 className="fw-bold mb-3">Manager Menu Editor ({menuItems.length} Items) — Full Edit &amp; Availability</h5>

              {editingItemId !== null && (
                <div className="p-3 mb-3 rounded-3 border border-warning bg-warning bg-opacity-10">
                  <div className="d-flex justify-content-between align-items-center mb-2">
                    <h6 className="fw-bold mb-0">Editing Menu Item #{editingItemId}</h6>
                    <button
                      type="button"
                      className="btn btn-sm btn-outline-dark py-0 px-2"
                      onClick={() => setEditingItemId(null)}
                    >
                      Cancel
                    </button>
                  </div>
                  <form
                    className="row g-2"
                    onSubmit={async (e) => {
                      e.preventDefault();
                      if (!editName.trim() || !editPrice) return;
                      await updateMenuItem(editingItemId, {
                        name: editName.trim(),
                        categoryId: Number(editCatId),
                        price: Number(editPrice),
                        description: editDesc.trim(),
                        imageUrl: editImageUrl.trim() || undefined,
                      });
                      setEditingItemId(null);
                    }}
                  >
                    <div className="col-sm-6">
                      <label className="small fw-semibold">Item Name</label>
                      <input
                        className="form-control form-control-sm"
                        value={editName}
                        onChange={(e) => setEditName(e.target.value)}
                        required
                      />
                    </div>
                    <div className="col-sm-3">
                      <label className="small fw-semibold">Category</label>
                      <select
                        className="form-select form-select-sm"
                        value={editCatId}
                        onChange={(e) => setEditCatId(Number(e.target.value))}
                      >
                        {categories.map((c) => (
                          <option key={c.id} value={c.id}>{c.name}</option>
                        ))}
                      </select>
                    </div>
                    <div className="col-sm-3">
                      <label className="small fw-semibold">Price (Rs.)</label>
                      <input
                        type="number"
                        className="form-control form-control-sm"
                        value={editPrice}
                        onChange={(e) => setEditPrice(e.target.value)}
                        required
                      />
                    </div>
                    <div className="col-sm-6">
                      <label className="small fw-semibold">Description</label>
                      <input
                        className="form-control form-control-sm"
                        value={editDesc}
                        onChange={(e) => setEditDesc(e.target.value)}
                      />
                    </div>
                    <div className="col-sm-6">
                      <label className="small fw-semibold">Image URL</label>
                      <input
                        className="form-control form-control-sm"
                        value={editImageUrl}
                        onChange={(e) => setEditImageUrl(e.target.value)}
                      />
                    </div>
                    <div className="col-12 d-flex justify-content-end gap-2 mt-2">
                      <button
                        type="button"
                        className="btn btn-sm btn-outline-secondary"
                        onClick={() => setEditingItemId(null)}
                      >
                        Cancel
                      </button>
                      <button type="submit" className="btn btn-sm btn-dark text-warning fw-bold px-3">
                        Save Menu Changes
                      </button>
                    </div>
                  </form>
                </div>
              )}

              <div className="table-responsive">
                <table className="table table-sm align-middle">
                  <thead>
                    <tr>
                      <th>Item</th>
                      <th>Category</th>
                      <th>Price</th>
                      <th>Status</th>
                      <th className="text-end">Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {menuItems.map((m) => (
                      <tr key={m.id}>
                        <td>
                          <div className="fw-semibold">{m.name}</div>
                          <div className="small text-muted text-truncate" style={{ maxWidth: 260 }}>
                            {m.description}
                          </div>
                        </td>
                        <td className="small text-muted">{m.category?.name}</td>
                        <td>
                          <span className="fw-bold text-danger">Rs. {m.price}</span>
                        </td>
                        <td>
                          <span className={`badge ${m.isAvailable ? 'bg-success' : 'bg-secondary'}`}>
                            {m.isAvailable ? 'Available' : 'Deactivated'}
                          </span>
                        </td>
                        <td className="text-end text-nowrap">
                          <button
                            className="btn btn-sm btn-outline-dark py-0 px-2 me-1"
                            onClick={() => {
                              setEditingItemId(m.id);
                              setEditName(m.name);
                              setEditDesc(m.description || '');
                              setEditPrice(String(m.price));
                              setEditCatId(m.categoryId || m.category?.id || categories[0]?.id || 1);
                              setEditImageUrl(m.imageUrl || '');
                            }}
                          >
                            Edit Item
                          </button>
                          <button
                            className={`btn btn-sm py-0 px-2 ${m.isAvailable ? 'btn-outline-danger' : 'btn-outline-success'}`}
                            onClick={() => toggleMenuItemAvailability(m.id)}
                          >
                            {m.isAvailable ? 'Deactivate' : 'Activate'}
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* TAB 4: SUPPLIERS (SEARCHABLE CRUD) & EXPENSES (FR-09, FR-11) */}
      {tab === 'suppliers' && (
        <div className="row g-4">
          <div className="col-md-6">
            <div className="cz-kpi-card">
              <h5 className="fw-bold mb-3">Suppliers Management (FR-09)</h5>
              <form
                className="row g-2 mb-3"
                onSubmit={async (e) => {
                  e.preventDefault();
                  if (!supName || !supPhone) return;
                  await addSupplier({ name: supName, phone: supPhone, email: supEmail });
                  setSupName('');
                  setSupPhone('');
                  setSupEmail('');
                }}
              >
                <div className="col-6">
                  <input className="form-control form-control-sm" placeholder="Supplier Name" value={supName} onChange={(e) => setSupName(e.target.value)} required />
                </div>
                <div className="col-6">
                  <input className="form-control form-control-sm" placeholder="Phone (+92-...)" value={supPhone} onChange={(e) => setSupPhone(e.target.value)} required />
                </div>
                <div className="col-8">
                  <input type="email" className="form-control form-control-sm" placeholder="Email (optional)" value={supEmail} onChange={(e) => setSupEmail(e.target.value)} />
                </div>
                <div className="col-4">
                  <button className="btn btn-sm cz-btn-yellow w-100 fw-bold">Add Supplier</button>
                </div>
              </form>

              <div className="input-group input-group-sm mb-3">
                <span className="input-group-text bg-light"><Search size={14} /></span>
                <input
                  className="form-control"
                  placeholder="Search suppliers by name, phone, or email..."
                  value={supplierSearch}
                  onChange={(e) => setSupplierSearch(e.target.value)}
                />
              </div>

              {filteredSuppliers.map((s) => (
                <div key={s.id} className="small border-bottom py-2 d-flex justify-content-between align-items-center">
                  <div>
                    <div className="fw-bold">{s.name}</div>
                    <div className="text-muted">{s.phone} {s.email ? `• ${s.email}` : ''}</div>
                  </div>
                  <button
                    className={`btn btn-sm py-0 px-2 ${s.isActive ? 'btn-outline-danger' : 'btn-outline-success'}`}
                    onClick={() => toggleSupplierActive(s.id)}
                  >
                    {s.isActive ? 'Deactivate' : 'Activate'}
                  </button>
                </div>
              ))}
            </div>
          </div>

          <div className="col-md-6">
            <div className="cz-kpi-card">
              <h5 className="fw-bold mb-3">Business Expenses (FR-11)</h5>
              <form
                onSubmit={async (e) => {
                  e.preventDefault();
                  if (!expAmt || !expDesc) return;
                  await addExpense({ category: expCat, amount: Number(expAmt), description: expDesc });
                  setExpAmt('');
                  setExpDesc('');
                }}
                className="d-flex flex-column gap-2 mb-3"
              >
                <div className="row g-2">
                  <div className="col-6">
                    <select className="form-select form-select-sm" value={expCat} onChange={(e) => setExpCat(e.target.value)}>
                      <option>Utilities</option>
                      <option>Packaging</option>
                      <option>Staff & Fuel</option>
                      <option>Maintenance</option>
                    </select>
                  </div>
                  <div className="col-6">
                    <input type="number" className="form-control form-control-sm" placeholder="Amount (Rs.)" value={expAmt} onChange={(e) => setExpAmt(e.target.value)} required />
                  </div>
                </div>
                <input className="form-control form-control-sm" placeholder="Description" value={expDesc} onChange={(e) => setExpDesc(e.target.value)} required />
                <button className="btn cz-btn-orange btn-sm fw-bold">Save Expense</button>
              </form>

              {expenses.map((ex) => (
                <div key={ex.id} className="small border-bottom py-2 d-flex justify-content-between">
                  <div>
                    <span className="badge bg-dark text-warning me-2">{ex.category}</span>
                    {ex.description}
                  </div>
                  <strong className="text-danger">Rs. {ex.amount.toLocaleString()}</strong>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* TAB 5: USERS & ROLES (FR-13) + PROMOTIONS CRUD (FR-15) */}
      {tab === 'users' && (
        <div className="row g-4">
          <div className="col-lg-6">
            <div className="cz-kpi-card">
              <h5 className="fw-bold mb-3">Users & Role-Based Access (FR-13)</h5>
              <form
                className="row g-2 mb-3"
                onSubmit={async (e) => {
                  e.preventDefault();
                  if (!uName || !uEmail) return;
                  await addUserAccount({ name: uName, email: uEmail, password: uPass, role: uRole });
                  setUName('');
                  setUEmail('');
                }}
              >
                <div className="col-6">
                  <input className="form-control form-control-sm" placeholder="Full Name" value={uName} onChange={(e) => setUName(e.target.value)} required />
                </div>
                <div className="col-6">
                  <input type="email" className="form-control form-control-sm" placeholder="Email" value={uEmail} onChange={(e) => setUEmail(e.target.value)} required />
                </div>
                <div className="col-5">
                  <input type="password" className="form-control form-control-sm" placeholder="Password" value={uPass} onChange={(e) => setUPass(e.target.value)} required />
                </div>
                <div className="col-4">
                  <select className="form-select form-select-sm" value={uRole} onChange={(e) => setURole(e.target.value as UserRole)}>
                    <option value="ADMIN">ADMIN</option>
                    <option value="STAFF">STAFF</option>
                    <option value="RIDER">RIDER</option>
                    <option value="CUSTOMER">CUSTOMER</option>
                  </select>
                </div>
                <div className="col-3">
                  <button className="btn btn-sm cz-btn-yellow w-100 fw-bold">Add</button>
                </div>
              </form>

              <div className="table-responsive">
                <table className="table table-sm align-middle mb-0">
                  <thead>
                    <tr>
                      <th>User</th>
                      <th>Role</th>
                      <th className="text-end">Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    {users.map((u) => (
                      <tr key={u.id}>
                        <td>
                          <div className="fw-bold small">{u.name}</div>
                          <div className="text-muted" style={{ fontSize: '0.75rem' }}>{u.email}</div>
                        </td>
                        <td>
                          <select
                            className="form-select form-select-sm"
                            style={{ width: 115 }}
                            value={u.role}
                            onChange={(e) => updateUserRole(u.id, e.target.value as UserRole)}
                          >
                            <option value="ADMIN">ADMIN</option>
                            <option value="STAFF">STAFF</option>
                            <option value="RIDER">RIDER</option>
                            <option value="CUSTOMER">CUSTOMER</option>
                          </select>
                        </td>
                        <td className="text-end">
                          <button
                            className={`btn btn-sm py-0 px-2 ${u.isActive ? 'btn-outline-danger' : 'btn-outline-success'}`}
                            onClick={() => toggleUserActive(u.id)}
                          >
                            {u.isActive ? 'Deactivate' : 'Activate'}
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>

          <div className="col-lg-6">
            <div className="cz-kpi-card">
              <h5 className="fw-bold mb-3">Promotions & Discount Codes (FR-15)</h5>
              <form
                className="row g-2 mb-3"
                onSubmit={async (e) => {
                  e.preventDefault();
                  if (!promoTitle || !promoCode) return;
                  await addPromotion({
                    title: promoTitle,
                    code: promoCode,
                    discountType: promoType,
                    discountValue: Number(promoVal),
                    minOrderAmount: Number(promoMin),
                    startsAt: new Date().toISOString(),
                    endsAt: new Date(`${promoEnd}T23:59:59Z`).toISOString(),
                  });
                  setPromoTitle('');
                  setPromoCode('');
                }}
              >
                <div className="col-7">
                  <input className="form-control form-control-sm" placeholder="Promotion Title" value={promoTitle} onChange={(e) => setPromoTitle(e.target.value)} required />
                </div>
                <div className="col-5">
                  <input className="form-control form-control-sm" placeholder="Code (e.g. CHEEZY15)" value={promoCode} onChange={(e) => setPromoCode(e.target.value)} required />
                </div>
                <div className="col-4">
                  <select className="form-select form-select-sm" value={promoType} onChange={(e) => setPromoType(e.target.value as any)}>
                    <option value="PERCENTAGE">% Off</option>
                    <option value="FIXED">Flat Rs. Off</option>
                  </select>
                </div>
                <div className="col-4">
                  <input type="number" className="form-control form-control-sm" placeholder="Value" value={promoVal} onChange={(e) => setPromoVal(e.target.value)} required />
                </div>
                <div className="col-4">
                  <input type="number" className="form-control form-control-sm" placeholder="Min Order" value={promoMin} onChange={(e) => setPromoMin(e.target.value)} required />
                </div>
                <div className="col-7">
                  <input type="date" className="form-control form-control-sm" value={promoEnd} onChange={(e) => setPromoEnd(e.target.value)} required />
                </div>
                <div className="col-5">
                  <button className="btn btn-sm cz-btn-orange w-100 fw-bold">Create Promo</button>
                </div>
              </form>

              {promotions.map((p) => (
                <div key={p.id} className="small border-bottom py-2 d-flex justify-content-between align-items-center">
                  <div>
                    <span className="badge bg-warning text-dark me-2">{p.code}</span>
                    <strong>{p.title}</strong>
                    <div className="text-muted">
                      {p.discountValue}{p.discountType === 'PERCENTAGE' ? '%' : ' Rs.'} off • Min Rs. {p.minOrderAmount}
                    </div>
                  </div>
                  <button
                    className={`btn btn-sm py-0 px-2 ${p.isActive ? 'btn-outline-danger' : 'btn-outline-success'}`}
                    onClick={() => togglePromotionActive(p.id)}
                  >
                    {p.isActive ? 'Deactivate' : 'Activate'}
                  </button>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
