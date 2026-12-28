# Deliverable 4 — Final Complete Working Full-Stack Application (Docker + Separate RBAC Portals + AI)

**Course:** CS-301L Full Stack Web Development Lab — Air University Islamabad (Fall 2026)  
**Instructor:** Sir. Hafiz Obaidullah Khan  
**Group Members:** Hammad Mehmood (`241795`), Muhammad Abdullah Khan (`241921`), Muhammad Zunoorain Haider (`241918`)

## Live 100% Docker Deployment Links
- **Live Docker Frontend (Nginx Container):** https://servestack-web.onrender.com/
- **Live Docker Backend API (NestJS Container + Neon PostgreSQL):** https://servestack-api-docker.onrender.com/api/health
- **Interactive Swagger API Docs:** https://servestack-api-docker.onrender.com/api/docs
- **Local 3-Container Docker Compose:** `docker compose up -d --build` → `http://localhost:8080`
- **Deliverable 4 Final Submission ZIP:** Attached to GitHub Release [`v4.1-deliverable-4-final`](https://github.com/abdullahkhan921/servestack/releases/tag/v4.1-deliverable-4-final) (`ServeStack-Deliverable4-Final-Submission.zip`)

## Complete Implemented Scope
1. **4 Strictly Separated Role-Based Portals (`JWT` + `RolesGuard` + `ProtectedRoute` 403):**
   - **Customer Portal (`/`, `/track`):** Storefront Menu, Delivery/Pick-Up branches, Cart, Promos, Stripe/JazzCash/EasyPaisa/COD Checkout, Live Tracking, Re-Order, AI Assistant, Maps.
   - **Manager Portal (`/manager` — `ADMIN` only):** Read-only Revenue & Order Figures, Weekly/Monthly/Yearly Graphs, Best/Worst Products, Full Menu Editor, Inventory Auto-Reorder (`< 5`), Suppliers/Purchases, Expenses, Users & Promos.
   - **Kitchen Portal (`/kitchen` — `STAFF` only):** Receives only payment-authorized customer orders for Accept/Reject, 5-stage Kitchen Board, Rider Dispatch & Printable Slips (zero menu catalog, zero manager access).
   - **Rider Portal (`/rider` — `RIDER` only):** Assigned Deliveries, Live GPS Broadcast, Google Maps navigation & delivery progression.
2. **Real AI & External Integrations:**
   - **Gemini AI Assistant (`POST /api/chat` via `@google/genai` `gemini-3.5-flash-lite`):** Grounded in live PostgreSQL menu, ingredients, active promo codes & live order tracking.
   - **Pre-trained BERT Reviews & Hybrid Recommendations:** `nlptown/bert-base-multilingual-uncased-sentiment` + order co-occurrence ranking.
   - **Multi-Gateway Payments:** Stripe PaymentIntents + realistic JazzCash/EasyPaisa mobile wallet modal (`0300-0000000` Insufficient Balance demo).
   - **Automated Unit Tests:** `5/5` Jest test suites, `11/11` unit tests passing.
