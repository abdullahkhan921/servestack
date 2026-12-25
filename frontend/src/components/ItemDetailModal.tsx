import React, { useState } from 'react';
import { Minus, Plus, Sparkles, Star, X } from 'lucide-react';
import { MenuItem } from '../types';
import { useApp } from '../context/AppContext';

interface Props {
  item: MenuItem | null;
  onClose: () => void;
}

const ADDONS = [
  'Extra Mozzarella Cheese (+Rs. 120)',
  'Signature Garlic Mayo Dip (+Rs. 120)',
  'Spicy Jalapenos (+Rs. 120)',
];

export const ItemDetailModal: React.FC<Props> = ({ item, onClose }) => {
  const { addToCart, reviews, submitReview, user } = useApp();
  const [size, setSize] = useState<'Regular' | 'Large' | 'Party'>('Regular');
  const [selectedAddons, setSelectedAddons] = useState<string[]>([]);
  const [qty, setQty] = useState(1);
  const [activeTab, setActiveTab] = useState<'customize' | 'reviews'>('customize');

  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState('');
  const [reviewerName, setReviewerName] = useState(user?.name || '');

  if (!item) return null;

  const itemReviews = reviews.filter((r) => r.menuItemId === item.id);
  const sizeUpcharge = size === 'Large' ? 350 : size === 'Party' ? 650 : 0;
  const totalUnit = Number(item.price) + sizeUpcharge + selectedAddons.length * 120;

  const toggleAddon = (a: string) => {
    setSelectedAddons((prev) =>
      prev.includes(a) ? prev.filter((x) => x !== a) : [...prev, a],
    );
  };

  const handleReviewSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!comment.trim()) return;
    await submitReview({
      menuItemId: item.id,
      rating,
      comment,
      reviewerName: reviewerName.trim() || 'Guest Customer',
    });
    setComment('');
  };

  return (
    <div
      className="modal d-block"
      style={{ background: 'rgba(0,0,0,0.6)', zIndex: 1075 }}
      onClick={onClose}
    >
      <div className="modal-dialog modal-dialog-centered modal-lg" onClick={(e) => e.stopPropagation()}>
        <div className="modal-content rounded-4 overflow-hidden border-0 shadow-lg">
          <div className="row g-0">
            <div className="col-md-5 position-relative bg-dark">
              <img
                src={item.imageUrl || ''}
                alt={item.name}
                referrerPolicy="no-referrer"
                className="w-100 h-100 object-fit-cover"
                style={{ minHeight: 280 }}
              />
              <button
                className="btn btn-sm btn-dark rounded-circle position-absolute top-0 end-0 m-2 p-1 d-md-none"
                onClick={onClose}
              >
                <X size={18} />
              </button>
              <div className="position-absolute bottom-0 start-0 end-0 p-3 text-white" style={{ background: 'linear-gradient(transparent, rgba(0,0,0,0.85))' }}>
                <span className="badge bg-warning text-dark fw-bold mb-1">
                  ★ {item.rating || 4.8} • {item.sentimentPercent || 95}% Positive (BERT)
                </span>
                <h5 className="fw-bold mb-0">{item.name}</h5>
              </div>
            </div>

            <div className="col-md-7 d-flex flex-column">
              <div className="p-3 border-bottom d-flex justify-content-between align-items-center">
                <div className="btn-group btn-group-sm">
                  <button
                    className={`btn fw-bold ${activeTab === 'customize' ? 'cz-btn-yellow' : 'btn-outline-dark'}`}
                    onClick={() => setActiveTab('customize')}
                  >
                    Customize Order
                  </button>
                  <button
                    className={`btn fw-bold ${activeTab === 'reviews' ? 'cz-btn-yellow' : 'btn-outline-dark'}`}
                    onClick={() => setActiveTab('reviews')}
                  >
                    Reviews & BERT ({itemReviews.length})
                  </button>
                </div>
                <button className="btn btn-sm btn-light rounded-circle p-1 d-none d-md-inline-flex" onClick={onClose}>
                  <X size={18} />
                </button>
              </div>

              <div className="p-3 flex-grow-1 overflow-auto" style={{ maxHeight: 400 }}>
                {activeTab === 'customize' ? (
                  <>
                    <p className="small text-muted mb-3">{item.description}</p>

                    <div className="mb-3">
                      <label className="fw-bold small mb-2 d-block">Choose Size</label>
                      <div className="row g-2">
                        {(['Regular', 'Large', 'Party'] as const).map((s) => (
                          <div className="col-4" key={s}>
                            <button
                              type="button"
                              onClick={() => setSize(s)}
                              className={`btn btn-sm w-100 py-2 fw-bold rounded-3 ${
                                size === s ? 'cz-btn-yellow border border-dark' : 'btn-outline-secondary'
                              }`}
                            >
                              <div>{s}</div>
                              <div style={{ fontSize: '0.7rem' }}>
                                {s === 'Regular' ? 'Base' : s === 'Large' ? '+Rs. 350' : '+Rs. 650'}
                              </div>
                            </button>
                          </div>
                        ))}
                      </div>
                    </div>

                    <div className="mb-3">
                      <label className="fw-bold small mb-2 d-block">Add Extra Cravings (Optional)</label>
                      <div className="d-flex flex-column gap-2">
                        {ADDONS.map((addon) => (
                          <label
                            key={addon}
                            className="d-flex align-items-center gap-2 p-2 rounded-3 border small cursor-pointer"
                          >
                            <input
                              type="checkbox"
                              className="form-check-input mt-0"
                              checked={selectedAddons.includes(addon)}
                              onChange={() => toggleAddon(addon)}
                            />
                            <span className="fw-medium">{addon}</span>
                          </label>
                        ))}
                      </div>
                    </div>
                  </>
                ) : (
                  <>
                    <form onSubmit={handleReviewSubmit} className="p-3 rounded-3 bg-light border mb-3">
                      <div className="fw-bold small mb-2 d-flex align-items-center gap-1">
                        <Sparkles size={14} className="text-warning" /> Write a Review (Analyzed by Pre-trained BERT)
                      </div>
                      <div className="row g-2 mb-2">
                        <div className="col-7">
                          <input
                            className="form-control form-control-sm"
                            placeholder="Your name"
                            value={reviewerName}
                            onChange={(e) => setReviewerName(e.target.value)}
                          />
                        </div>
                        <div className="col-5">
                          <select
                            className="form-select form-select-sm"
                            value={rating}
                            onChange={(e) => setRating(Number(e.target.value))}
                          >
                            {[5, 4, 3, 2, 1].map((n) => (
                              <option key={n} value={n}>
                                {n} ★ Stars
                              </option>
                            ))}
                          </select>
                        </div>
                      </div>
                      <textarea
                        className="form-control form-control-sm mb-2"
                        rows={2}
                        placeholder="Share how it tasted..."
                        value={comment}
                        onChange={(e) => setComment(e.target.value)}
                        required
                      />
                      <button type="submit" className="btn btn-sm cz-btn-orange fw-bold px-3">
                        Post Review
                      </button>
                    </form>

                    {itemReviews.length === 0 ? (
                      <div className="text-center text-muted small py-3">
                        No reviews yet—be the first to review {item.name}!
                      </div>
                    ) : (
                      <div className="d-flex flex-column gap-2">
                        {itemReviews.map((r) => (
                          <div key={r.id} className="p-2 rounded-3 border bg-white small">
                            <div className="d-flex justify-content-between align-items-center mb-1">
                              <span className="fw-bold">{r.reviewerName}</span>
                              <span className="d-inline-flex align-items-center gap-1">
                                <span className="text-warning fw-bold">
                                  <Star size={12} fill="currentColor" /> {r.rating}/5
                                </span>
                                <span
                                  className={`badge ${
                                    r.sentimentLabel === 'POSITIVE'
                                      ? 'bg-success'
                                      : r.sentimentLabel === 'NEGATIVE'
                                      ? 'bg-danger'
                                      : 'bg-secondary'
                                  }`}
                                >
                                  BERT: {r.sentimentLabel} ({Math.round(r.sentimentScore * 100)}%)
                                </span>
                              </span>
                            </div>
                            <div className="text-muted">{r.comment}</div>
                          </div>
                        ))}
                      </div>
                    )}
                  </>
                )}
              </div>

              {activeTab === 'customize' && (
                <div className="p-3 border-top bg-light d-flex align-items-center justify-content-between gap-3">
                  <div className="d-flex align-items-center gap-2">
                    <button
                      className="btn btn-outline-dark btn-sm rounded-circle p-1"
                      onClick={() => setQty((q) => Math.max(1, q - 1))}
                    >
                      <Minus size={15} />
                    </button>
                    <span className="fw-bold fs-5 px-2">{qty}</span>
                    <button
                      className="btn cz-btn-yellow btn-sm rounded-circle p-1"
                      onClick={() => setQty((q) => q + 1)}
                    >
                      <Plus size={15} />
                    </button>
                  </div>
                  <button
                    className="btn cz-btn-orange flex-grow-1 py-2 fw-bold"
                    onClick={() => {
                      addToCart(item, qty, size, selectedAddons);
                      onClose();
                    }}
                  >
                    Add to Cart • Rs. {(totalUnit * qty).toLocaleString()}
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
