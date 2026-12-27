import React, { useEffect, useRef, useState } from 'react';
import {
  ChevronLeft,
  ChevronRight,
  Clock,
  Flame,
  Heart,
  Megaphone,
  Minus,
  Navigation,
  Phone,
  Plus,
  ShoppingCart,
  Sparkles,
  Star,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { HERO_SLIDES } from '../data/demoData';
import { MenuItem } from '../types';
import { ItemDetailModal } from '../components/ItemDetailModal';

interface HomePageProps {
  searchQuery: string;
}

export const HomePage: React.FC<HomePageProps> = ({ searchQuery }) => {
  const {
    categories,
    menuItems,
    cart,
    cartTotal,
    addToCart,
    updateCartQty,
    setCartOpen,
    favorites,
    toggleFavorite,
    selectedBranch,
    setLocationModalOpen,
    showToast,
  } = useApp();

  const [slideIdx, setSlideIdx] = useState(0);
  const [selectedCategory, setSelectedCategory] = useState<string>('ALL');
  const [activeItem, setActiveItem] = useState<MenuItem | null>(null);
  const [newsletterEmail, setNewsletterEmail] = useState('');
  const exploreRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const timer = setInterval(() => {
      setSlideIdx((i) => (i + 1) % HERO_SLIDES.length);
    }, 5500);
    return () => clearInterval(timer);
  }, []);

  const currentSlide = HERO_SLIDES[slideIdx];

  const filteredItems = menuItems.filter((item) => {
    const matchesSearch =
      !searchQuery.trim() ||
      item.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (item.description || '').toLowerCase().includes(searchQuery.toLowerCase()) ||
      (item.category?.name || '').toLowerCase().includes(searchQuery.toLowerCase());
    const matchesCat =
      selectedCategory === 'ALL' || item.category?.name === selectedCategory;
    return item.isAvailable && matchesSearch && matchesCat;
  });

  const recommended = menuItems.filter((m) => m.isFeatured && m.isAvailable).slice(0, 4);

  const visibleCategories =
    selectedCategory === 'ALL'
      ? categories
      : categories.filter((c) => c.name === selectedCategory);

  const getCartQty = (id: number) =>
    cart.filter((c) => c.menuItem.id === id).reduce((sum, c) => sum + c.quantity, 0);

  const scrollExplore = (dir: -1 | 1) => {
    exploreRef.current?.scrollBy({ left: dir * 460, behavior: 'smooth' });
  };

  return (
    <div>
      {/* 1. EXACT FULL-BLEED CHEEZIOUS HERO CAROUSEL (KV-02 & KV-01) */}
      <section className="cz-hero-carousel">
        <img
          src={currentSlide.image}
          alt={currentSlide.alt}
          referrerPolicy="no-referrer"
          className="cz-hero-img"
          style={{ cursor: 'pointer' }}
          onClick={() => {
            setSelectedCategory(currentSlide.categoryFilter);
            document.getElementById('menu-section')?.scrollIntoView({ behavior: 'smooth' });
          }}
        />

        <button
          type="button"
          className="cz-hero-nav-btn"
          style={{ left: 16 }}
          onClick={() => setSlideIdx((i) => (i - 1 + HERO_SLIDES.length) % HERO_SLIDES.length)}
          aria-label="Previous banner"
        >
          <ChevronLeft size={22} />
        </button>

        <button
          type="button"
          className="cz-hero-nav-btn"
          style={{ right: 16 }}
          onClick={() => setSlideIdx((i) => (i + 1) % HERO_SLIDES.length)}
          aria-label="Next banner"
        >
          <ChevronRight size={22} />
        </button>

        {/* Exact centered orange-red indicator pill (● ▬) */}
        <div className="cz-hero-dots-pill">
          {HERO_SLIDES.map((s, idx) => (
            <button
              key={s.id}
              type="button"
              onClick={() => setSlideIdx(idx)}
              className={`cz-hero-dot ${idx === slideIdx ? 'active' : ''}`}
              style={{ width: 8 }}
              aria-label={`Banner ${idx + 1}`}
            />
          ))}
        </div>
      </section>

      <main className="container-xl py-4">
        {/* 2. EXACT CHEEZIOUS "EXPLORE MENU" YELLOW-BORDERED CAROUSEL */}
        <section className="mb-5">
          <div className="d-flex justify-content-between align-items-center mb-3">
            <h3 className="fw-bold mb-0">Explore Menu</h3>
            <div className="d-flex align-items-center gap-2">
              <button
                type="button"
                className="btn btn-sm rounded-circle border"
                style={{ width: 34, height: 34, color: '#f15b25' }}
                onClick={() => scrollExplore(-1)}
                aria-label="Scroll categories left"
              >
                <ChevronLeft size={16} />
              </button>
              <button
                type="button"
                className="btn btn-sm rounded-circle border"
                style={{ width: 34, height: 34, color: '#f15b25' }}
                onClick={() => scrollExplore(1)}
                aria-label="Scroll categories right"
              >
                <ChevronRight size={16} />
              </button>
              <button
                type="button"
                className="btn btn-link fw-bold text-decoration-none p-0 ms-1"
                style={{ color: '#f15b25', fontSize: '0.88rem' }}
                onClick={() => {
                  setSelectedCategory('ALL');
                  document.getElementById('menu-section')?.scrollIntoView({ behavior: 'smooth' });
                }}
              >
                VIEW ALL
              </button>
            </div>
          </div>

          <div ref={exploreRef} className="cz-explore-strip">
            {categories.map((cat) => (
              <div
                key={cat.id}
                className={`cz-explore-card ${selectedCategory === cat.name ? 'active' : ''}`}
                onClick={() => {
                  setSelectedCategory(cat.name);
                  document.getElementById('menu-section')?.scrollIntoView({ behavior: 'smooth' });
                }}
              >
                <img
                  src={cat.imageUrl}
                  alt={cat.name}
                  referrerPolicy="no-referrer"
                  loading="lazy"
                />
                <div className="fw-bold small text-dark">{cat.name}</div>
              </div>
            ))}
          </div>
        </section>

        {/* 3. PERSONALIZED RECOMMENDATIONS (AI • PRE-TRAINED BERT + ORDER HISTORY) */}
        {!searchQuery && selectedCategory === 'ALL' && (
          <section
            className="mb-5 p-3 p-md-4 rounded-4"
            style={{ background: '#fffbeb', border: '1.5px solid #fde047' }}
          >
            <div className="d-flex flex-wrap justify-content-between align-items-center mb-3 gap-2">
              <div className="d-flex flex-wrap align-items-center gap-2">
                <Sparkles size={20} style={{ color: '#f15b25' }} />
                <h4 className="fw-bold mb-0">Recommended For You</h4>
                <span className="badge bg-dark text-warning rounded-pill">
                  AI • Order &amp; BERT Rated
                </span>
              </div>
              <span className="small text-muted fw-medium">
                Personalized using order trends &amp; positive BERT review sentiment
              </span>
            </div>
            <div className="row g-3">
              {recommended.map((item) => (
                <div className="col-6 col-lg-3" key={item.id}>
                  <div className="cz-product-card">
                    <div
                      className="cz-product-img-box"
                      onClick={() => setActiveItem(item)}
                    >
                      <img
                        src={item.imageUrl || ''}
                        alt={item.name}
                        referrerPolicy="no-referrer"
                        className="cz-product-img"
                      />
                      <span
                        className="position-absolute top-0 start-0 m-2 badge rounded-pill"
                        style={{ background: '#f15b25', fontSize: '0.7rem' }}
                      >
                        <Flame size={11} className="me-1" />
                        {item.sentimentPercent || 95}% Positive
                      </span>
                    </div>
                    <div className="p-2 p-sm-3 d-flex flex-column flex-grow-1">
                      <h6 className="fw-bold mb-1 text-truncate">{item.name}</h6>
                      <div className="d-flex flex-wrap align-items-center gap-1 gap-sm-2 mb-2">
                        <span className="cz-price-text">Rs. {item.price.toLocaleString()}</span>
                        {item.tag && <span className="cz-starting-pill">{item.tag}</span>}
                      </div>
                      <button
                        type="button"
                        className="cz-add-cart-btn mt-auto"
                        onClick={() => addToCart(item)}
                      >
                        + ADD TO CART
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </section>
        )}

        {/* 4. STICKY /MENU CATEGORY TABS + MENU GRID + RIGHT CART SIDEBAR */}
        <section id="menu-section" className="mb-5">
          <div className="cz-menu-tabs mb-4">
            <button
              type="button"
              className={`cz-menu-tab ${selectedCategory === 'ALL' ? 'active' : ''}`}
              onClick={() => setSelectedCategory('ALL')}
            >
              All Menu ({menuItems.filter((m) => m.isAvailable).length})
            </button>
            {categories.map((c) => (
              <button
                key={c.id}
                type="button"
                className={`cz-menu-tab ${selectedCategory === c.name ? 'active' : ''}`}
                onClick={() => setSelectedCategory(c.name)}
              >
                {c.name}
              </button>
            ))}
          </div>

          <div className="row g-4 align-items-start">
            {/* Left: Menu Sections */}
            <div className="col-xl-9">
              {filteredItems.length === 0 ? (
                <div className="text-center py-5 bg-light rounded-4 border">
                  <h5 className="fw-bold">No items found for &ldquo;{searchQuery}&rdquo;</h5>
                  <button
                    className="cz-btn-yellow mt-2"
                    onClick={() => setSelectedCategory('ALL')}
                  >
                    Show All Categories
                  </button>
                </div>
              ) : (
                visibleCategories.map((cat) => {
                  const catItems = filteredItems.filter((i) => i.category?.name === cat.name);
                  if (catItems.length === 0) return null;
                  return (
                    <div key={cat.id} className="mb-5">
                      <div className="d-flex align-items-center justify-content-between mb-3 pb-2 border-bottom">
                        <h4 className="fw-bold mb-0">{cat.name}</h4>
                        <span className="small text-muted fw-semibold">
                          {catItems.length} item{catItems.length > 1 ? 's' : ''}
                        </span>
                      </div>

                      <div className="row g-3">
                        {catItems.map((item) => {
                          const inCartQty = getCartQty(item.id);
                          const isFav = favorites.includes(item.id);
                          return (
                            <div className="col-12 col-sm-6 col-lg-4" key={item.id}>
                              <div className="cz-product-card">
                                <div
                                  className="cz-product-img-box"
                                  onClick={() => setActiveItem(item)}
                                >
                                  <img
                                    src={item.imageUrl || ''}
                                    alt={item.name}
                                    referrerPolicy="no-referrer"
                                    loading="lazy"
                                    className="cz-product-img"
                                  />
                                  <button
                                    type="button"
                                    className="cz-heart-btn"
                                    onClick={(e) => {
                                      e.stopPropagation();
                                      toggleFavorite(item.id);
                                    }}
                                    aria-label="Favorite"
                                  >
                                    <Heart
                                      size={16}
                                      fill={isFav ? '#f15b25' : 'none'}
                                      strokeWidth={2.2}
                                    />
                                  </button>
                                </div>

                                <div className="p-3 d-flex flex-column flex-grow-1">
                                  <h6
                                    className="fw-bold mb-1"
                                    style={{ cursor: 'pointer' }}
                                    onClick={() => setActiveItem(item)}
                                  >
                                    {item.name}
                                  </h6>
                                  <p className="small text-muted line-clamp-2 mb-3">
                                    {item.description}
                                  </p>

                                  <div className="mt-auto">
                                    <div className="d-flex align-items-center justify-content-between flex-wrap gap-1 mb-2">
                                      <div className="d-flex align-items-center gap-2">
                                        <span className="cz-price-text">
                                          Rs. {item.price.toLocaleString()}
                                        </span>
                                        {item.tag && (
                                          <span className="cz-starting-pill">{item.tag}</span>
                                        )}
                                      </div>
                                      <button
                                        type="button"
                                        className="btn btn-link btn-sm p-0 text-decoration-none text-muted fw-semibold"
                                        style={{ fontSize: '0.74rem' }}
                                        onClick={() => setActiveItem(item)}
                                      >
                                        <Star size={12} fill="#fbd116" color="#fbd116" className="me-1" />
                                        {item.rating} Reviews
                                      </button>
                                    </div>

                                    {inCartQty > 0 ? (
                                      <div
                                        className="d-flex align-items-center justify-content-between rounded-3 p-1"
                                        style={{ background: '#fffbeb', border: '1.5px solid #fbd116' }}
                                      >
                                        <button
                                          type="button"
                                          className="btn btn-sm btn-dark rounded-2 px-2 py-1"
                                          onClick={() => updateCartQty(item.id, -1)}
                                        >
                                          <Minus size={14} />
                                        </button>
                                        <span className="fw-bold small">{inCartQty} in Cart</span>
                                        <button
                                          type="button"
                                          className="btn btn-sm cz-btn-orange rounded-2 px-2 py-1"
                                          onClick={() => updateCartQty(item.id, 1)}
                                        >
                                          <Plus size={14} />
                                        </button>
                                      </div>
                                    ) : (
                                      <button
                                        type="button"
                                        className="cz-add-cart-btn"
                                        onClick={() => addToCart(item)}
                                      >
                                        + ADD TO CART
                                      </button>
                                    )}
                                  </div>
                                </div>
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  );
                })
              )}
            </div>

            {/* Right: Sticky Desktop Cart Summary Panel (matches cheezious.com/menu) */}
            <aside className="col-xl-3 d-none d-xl-block">
              <div
                className="p-3 rounded-4 border bg-white shadow-sm sticky-top"
                style={{ top: 136 }}
              >
                <div className="d-flex align-items-center justify-content-between pb-2 mb-3 border-bottom">
                  <h6 className="fw-bold mb-0 d-flex align-items-center gap-2">
                    <ShoppingCart size={18} style={{ color: '#f15b25' }} /> Your Cart
                  </h6>
                  <span className="badge bg-warning text-dark fw-bold">{cart.length} item(s)</span>
                </div>

                {cart.length === 0 ? (
                  <div className="text-center py-4 text-muted small">
                    <ShoppingCart size={36} className="mb-2 opacity-25" />
                    <div className="fw-semibold text-dark">Your cart is empty</div>
                    <div>Click &ldquo;+ ADD TO CART&rdquo; on any item to start ordering.</div>
                  </div>
                ) : (
                  <>
                    <div className="d-flex flex-column gap-2 mb-3" style={{ maxHeight: 280, overflowY: 'auto' }}>
                      {cart.map((c) => (
                        <div key={`${c.menuItem.id}-${c.size}`} className="d-flex justify-content-between align-items-center small border-bottom pb-2">
                          <div className="min-w-0 pe-2">
                            <div className="fw-bold text-truncate">{c.menuItem.name}</div>
                            <div className="text-muted">
                              {c.quantity} × Rs. {c.unitPrice.toLocaleString()}
                            </div>
                          </div>
                          <span className="fw-bold text-danger text-nowrap">
                            Rs. {(c.unitPrice * c.quantity).toLocaleString()}
                          </span>
                        </div>
                      ))}
                    </div>
                    <div className="d-flex justify-content-between fw-bold mb-3">
                      <span>Total</span>
                      <span style={{ color: '#ea580c' }}>Rs. {cartTotal.toLocaleString()}</span>
                    </div>
                    <button
                      type="button"
                      className="cz-btn-orange w-100"
                      onClick={() => setCartOpen(true)}
                    >
                      PROCEED TO CHECKOUT
                    </button>
                  </>
                )}
              </div>
            </aside>
          </div>
        </section>

        {/* 5. EXACT CHEEZIOUS 3 BRAND STORY FEATURE CARDS */}
        <section className="mb-5">
          <div className="row g-4 text-center">
            {[
              {
                title: 'Delivering cheezy khushiyan',
                desc: 'Hot, freshly baked pizzas and crispy burgers delivered right to your doorstep.',
                img: 'https://assets.cheezious.com/products/1784808300617-Crown%20Crust%20Pan.jpg',
              },
              {
                title: 'Fastest Growing Brand of the Year',
                desc: 'Loved across Rawalpindi & Islamabad for unmatched cheesy flavor and value deals.',
                img: 'https://assets.cheezious.com/products/1785073097896-Bazinga%20Burger%20(1).jpg',
              },
              {
                title: 'Made with fresh, local ingredients and love',
                desc: 'Quality-tracked kitchen inventory with automatic stock replenishment.',
                img: 'https://assets.cheezious.com/products/1784805087329-Behari%20Kebab%20Pan.jpg',
              },
            ].map((card) => (
              <div className="col-md-4" key={card.title}>
                <div className="p-3 rounded-4 border bg-white h-100 shadow-sm">
                  <img
                    src={card.img}
                    alt={card.title}
                    referrerPolicy="no-referrer"
                    className="w-100 rounded-3 object-fit-cover mb-3"
                    style={{ height: 220 }}
                  />
                  <h5 className="fw-bold mb-1">{card.title}</h5>
                  <p className="small text-muted mb-0">{card.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* 6. EXACT CHEEZIOUS "SPECIAL OFFERS & NEWS" NEWSLETTER BANNER */}
        <section className="cz-newsletter-box p-4 p-md-5 mb-5">
          <div className="cz-newsletter-blob d-none d-md-block" />
          <div className="row align-items-center position-relative g-4">
            <div className="col-md-7">
              <h3 className="fw-bold mb-2" style={{ color: '#f15b25' }}>
                Special Offers &amp; News
              </h3>
              <p className="text-muted mb-3">
                Subscribe now for news, promotions, and exclusive ServeStack deals right in your inbox.
              </p>
              <form
                className="d-flex flex-wrap gap-2"
                onSubmit={(e) => {
                  e.preventDefault();
                  if (!newsletterEmail.trim()) return;
                  showToast(`Subscribed ${newsletterEmail} for exclusive ServeStack deals!`, 'info');
                  setNewsletterEmail('');
                }}
              >
                <input
                  type="email"
                  required
                  className="form-control"
                  style={{ maxWidth: 320, borderRadius: 10 }}
                  placeholder="Enter Email Address"
                  value={newsletterEmail}
                  onChange={(e) => setNewsletterEmail(e.target.value)}
                />
                <button type="submit" className="cz-btn-yellow px-4">
                  SUBSCRIBE
                </button>
              </form>
            </div>
            <div className="col-md-5 text-center d-none d-md-block">
              <div className="d-inline-flex flex-column align-items-center">
                <Megaphone size={64} color="#111827" />
                <span className="fw-black fs-4 mt-2" style={{ fontWeight: 900, color: '#111827' }}>
                  let&apos;s talk CHEEZY!
                </span>
              </div>
            </div>
          </div>
        </section>

        {/* 7. BRANCH LOCATION & GOOGLE MAPS DIRECTIONS */}
        <section className="rounded-4 overflow-hidden bg-white border shadow-sm mb-4">
          <div className="row g-0 align-items-center">
            <div className="col-lg-5 p-4 p-md-5">
              <span className="badge rounded-pill mb-2" style={{ background: '#fbd116', color: '#111827' }}>
                BRANCH LOCATOR
              </span>
              <h4 className="fw-bold mb-2">{selectedBranch.name}</h4>
              <p className="text-muted small mb-3">{selectedBranch.address}</p>
              <div className="d-flex flex-column gap-2 small mb-4">
                <div className="d-flex align-items-center gap-2">
                  <Clock size={16} style={{ color: '#f15b25' }} /> Open Daily: {selectedBranch.hours || '11:00 AM – 03:00 AM'}
                </div>
                <div className="d-flex align-items-center gap-2">
                  <Phone size={16} style={{ color: '#f15b25' }} /> Hotline / WhatsApp: +92 300 1234567
                </div>
              </div>
              <div className="d-flex flex-wrap gap-2">
                <a
                  href={`https://www.google.com/maps/dir/?api=1&destination=${selectedBranch.lat},${selectedBranch.lng}`}
                  target="_blank"
                  rel="noreferrer"
                  className="cz-btn-orange text-decoration-none"
                >
                  <Navigation size={15} /> Get Directions
                </a>
                <button
                  type="button"
                  className="cz-btn-yellow"
                  onClick={() => setLocationModalOpen(true)}
                >
                  All Branches
                </button>
              </div>
            </div>
            <div className="col-lg-7">
              <iframe
                title="ServeStack Branch Map"
                src={`https://maps.google.com/maps?q=${selectedBranch.lat},${selectedBranch.lng}&z=15&output=embed`}
                width="100%"
                height="290"
                style={{ border: 0, display: 'block' }}
                loading="lazy"
              />
            </div>
          </div>
        </section>
      </main>

      {/* 8. COMPACT CLEAN LIGHT CHEEZIOUS-STYLE FOOTER */}
      <footer className="cz-footer-light py-4 mt-2">
        <div className="container-xl d-flex flex-wrap justify-content-between align-items-center gap-2 small">
          <div>
            <strong>ServeStack</strong> Copyright © {new Date().getFullYear()}. All Rights Reserved.
            <span className="ms-2 text-muted">
              (CS-301L — Hammad Mehmood, Muhammad Abdullah Khan, Muhammad Zunoorain Haider)
            </span>
          </div>
          <div className="d-flex gap-3 fw-semibold">
            <span>TERMS &amp; CONDITIONS</span>
            <span>|</span>
            <span>PRIVACY POLICY</span>
          </div>
        </div>
      </footer>

      <ItemDetailModal item={activeItem} onClose={() => setActiveItem(null)} />
    </div>
  );
};
