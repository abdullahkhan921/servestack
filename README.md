# ServeStack — Complete Full-Stack Fast-Food Ordering, POS & Inventory Management System

**Course:** CS-301L Full Stack Web Development Lab — Air University Islamabad Campus (Fall 2026)  
**Instructor:** Sir. Hafiz Obaidullah Khan  
**Submission:** **Deliverable 4 — Final Complete Working Application**  

### Live Production Links
| Resource | Live Link |
| :--- | :--- |
| **Live Web Application (Vercel)** | https://servestack-psi.vercel.app/ |
| **Live REST API (Render)** | https://servestack-api-l8ok.onrender.com/api/health |
| **Interactive Swagger OpenAPI Docs** | https://servestack-api-l8ok.onrender.com/api/docs |
| **GitHub Repository** | https://github.com/abdullahkhan921/servestack |
| **Jira Kanban Board (`29 / 29 Done`)** | https://students-team-fs5bg5hy.atlassian.net/jira/software/projects/SS/boards/3 |

### Group Members
- **Hammad Mehmood** (`241795`) — Team Lead, Auth/RBAC, Orders & POS Register, Restaurant Accept/Reject Panel, Admin Sales Reports & Analytics Graphs
- **Muhammad Abdullah Khan** (`241921`) — Menu & Categories CRUD, Inventory & Auto-Reorder (`Qty < 5`), Suppliers, Purchases, Expenses, Promotions, Neon PostgreSQL Schema & Seeding
- **Muhammad Zunoorain Haider** (`241918`) — Rider Portal & Live GPS Tracking, Stripe + JazzCash/EasyPaisa Payments, Pre-trained BERT Reviews & Personalized Recommendations, In-App Chatbot, Google Maps

---

## Project Deliverables Sequence (All Completed)

| Deliverable | Scope | Repository Path | Status |
| :--- | :--- | :--- | :---: |
| **Deliverable 1** | Project Proposal & Figma Mockups | `docs/deliverable-1/` | ✅ Completed |
| **Deliverable 2** | Software Requirements & Design Document (SRS, UML, ERD, Architecture) | `docs/deliverable-2/` | ✅ Completed |
| **Deliverable 3** | Complete NestJS + PostgreSQL Backend, Jira Board, GitHub Repo & Postman Collection | `backend/`, `jira/`, `postman/` | ✅ Completed |
| **Deliverable 4 (Final)** | Complete Working Full-Stack App (React Frontend + NestJS API + Neon PostgreSQL + AI/External APIs + Cloud Deployment) | `frontend/`, `backend/`, `render.yaml` | ✅ **Completed & Live** |

---

## Complete Feature & Scope Traceability (Proposal + SRS + Instructor Feedback)

| Requirement / Instructor Feedback | Implemented Capabilities | Frontend Page | Backend API |
| :--- | :--- | :--- | :--- |
| **Customer Ordering & Storefront (`FR-01`–`FR-03`)** | Cheezious-inspired storefront, Delivery & 2-column Pick-Up branch selector, category browsing, search, item customization, cart drawer, promo codes, WhatsApp click-to-chat | `/` (`HomePage`) | `/api/categories`, `/api/menu-items`, `/api/promotions`, `/api/orders` |
| **Order Tracking, Accept/Reject, Rider & Re-order** | Live order tracking timeline, Restaurant Side Panel (`Accept` / `Reject` with reason), validated status workflow, Rider Portal (`ASSIGNED` → `PICKED_UP` → `OUT_FOR_DELIVERY` → `DELIVERED`) + live GPS updates, one-click Re-order | `/track`, `/pos`, `/rider` | `/api/orders/:id/accept`, `/reject`, `/status`, `/assign-rider`, `/delivery-status`, `/reorder`, `/api/riders` |
| **Point-of-Sale (POS) & Payments (`FR-04`–`FR-05`)** | Modern POS register (Dine-In / Takeaway / Delivery, discount, 16% GST toggle, Cash Change Calculator, Printable Thermal Receipt), **Stripe** PaymentIntents & Webhooks, **JazzCash** & **EasyPaisa** simulated mobile wallet gateway (`03XX-XXXXXXX` + 4-digit MPIN, 2.4s confirmation spinner, `JC-`/`EP-` receipts, `0300-0000000` Insufficient Balance demo, official brand emblems) | `/pos`, Cart Drawer | `/api/payments/create-intent`, `/confirm`, `/refund`, `/webhook`, `/api/payments/wallet/pay` |
| **Inventory Tracking & Auto-Reorder (`Qty < 5`) (`FR-08`)** | Full inventory CRUD, stock adjustment (`+/-`), automatic low-stock alert & auto-generated supplier Purchase Order whenever `quantityOnHand < 5`, one-click auto-reorder sweep & receiving stock | `/admin` (Inventory tab) | `/api/inventory`, `/low-stock`, `/:id/adjust`, `/auto-reorder/run`, `/api/purchases/:id/receive` |
| **Pre-trained BERT Reviews & Personalized Recommendations** | 1–5 star customer reviews analyzed by pre-trained **BERT** (`nlptown/bert-base-multilingual-uncased-sentiment` via Hugging Face API with deterministic local fallback) feeding **hybrid personalized recommendations** (order history + category affinity + BERT sentiment ranking) | `/` (Item Detail & Recommended For You), `/admin` | `/api/reviews`, `/api/reviews/item/:id/summary`, `/api/recommendations` |
| **In-App Chatbot & Google Maps + Customer Location** | Floating ServeStack In-App Chatbot (menu/price search, order tracking, active deals, personalized suggestions, location & hours) + Google Maps directions, embed map, restaurant & customer GPS coordinates, Haversine distance & ETA | Floating Widget & Footer Map on `/` | `/api/chatbot/message`, `/api/chatbot/history`, `/api/maps/location` |
| **Admin CRUD Operations (`FR-06`–`FR-13`)** | Full CRUD for **Categories** (dependency-protected delete), **Menu Items** (historical order unit-price snapshots preserved), **Inventory**, **Suppliers**, **Purchases** (transactional stock increment), **Expenses** (void-protected), **Promotions**, and **Users / RBAC** (`ADMIN`, `STAFF`, `RIDER`, `CUSTOMER`) | `/admin` | `/api/categories`, `/menu-items`, `/inventory`, `/suppliers`, `/purchases`, `/expenses`, `/promotions`, `/users` |
| **Admin Reports & Sales Graphs (`FR-14`–`FR-15`)** | Date-range (`From`/`To`) Sales, Expenses & Net Profit summary, **Weekly / Monthly / Yearly** interactive revenue & order graphs (Recharts), and **Most-Selling & Worst-Selling Products** rankings | `/admin` (Analytics & Reports tab) | `/api/reports/summary`, `/sales-series`, `/product-performance` |

---

## Tech Stack & Architecture
- **Frontend (`frontend/`):** React 18, TypeScript, Vite 6, Bootstrap 5, Recharts, Lucide Icons, Axios, Vercel Speed Insights
- **Backend (`backend/`):** Node.js, NestJS 10, TypeORM, PostgreSQL (`pg`), Passport JWT + RBAC Guards, `bcryptjs`, `class-validator`, `@nestjs/swagger`, `@nestjs/throttler`
- **Database:** Cloud PostgreSQL on **Neon** (also works with local PostgreSQL or Docker Compose)
- **External APIs & AI:** Stripe API, JazzCash & EasyPaisa simulated wallet API, Hugging Face Pre-trained BERT Sentiment Model, Google Maps Directions/Distance API, WhatsApp Click-to-Chat

---

## Local Setup & Run Instructions

### 1. Backend (`http://localhost:3000/api`)
```bash
cd backend
cp .env.example .env      # On Windows: copy .env.example .env
# Edit backend/.env with your PostgreSQL DATABASE_URL (or DB_HOST/DB_USER/DB_PASSWORD/DB_NAME) and JWT_SECRET
npm install
npm run seed              # Creates all 15 relational tables and seeds sample data
npm run start:dev         # Runs API at http://localhost:3000/api and Swagger at http://localhost:3000/api/docs
```

### 2. Frontend (`http://localhost:5173`)
```bash
cd frontend
cp .env.example .env      # On Windows: copy .env.example .env
# Optional: set VITE_API_BASE_URL=http://localhost:3000/api (or live Render URL)
npm install
npm run dev               # Runs storefront, POS, Admin, Track, and Rider portal at http://localhost:5173
```

### 3. Run Automated Backend Unit Tests
```bash
cd backend
npm test
```

---

## Demo Credentials & Testing Guide

| Role | Email | Password | Access |
| :--- | :--- | :--- | :--- |
| **Admin** | `admin@servestack.pk` | `Admin123!` | Full Admin CRUD, Inventory Auto-Reorder, Users/RBAC, Sales Graphs & Reports |
| **Staff** | `staff@servestack.pk` | `Staff123!` | POS Register, Kitchen Panel (Accept/Reject/Status), Rider Dispatch |
| **Rider** | `rider@servestack.pk` | `Rider123!` | Rider Portal, Assigned Deliveries, Live GPS & Delivery Status Updates |
| **Customer** | `customer@servestack.pk` | `Customer123!` | Storefront Ordering, Order Tracking, Re-order, BERT Reviews |

### Payment Gateway Testing (POS `/pos` & Cart Checkout)
- **JazzCash / EasyPaisa Success:** Enter any 11-digit Pakistani mobile number starting with `03` (e.g., `0301-1234567`) and any 4-digit MPIN (e.g., `1234`) → 2.4s confirmation spinner → generates `JC-...` / `EP-...` receipt & printable thermal receipt.
- **JazzCash / EasyPaisa Failure Demo:** Enter `0300-0000000` with any 4-digit MPIN → triggers **"Payment Failed: Insufficient Balance"** error handling alert.
- **Stripe:** Creates & confirms Stripe PaymentIntent (automatically runs in realistic sandbox simulation mode when no live `STRIPE_SECRET_KEY` is supplied).

---

## Postman Collection & Jira Export
- **Postman Collection:** `postman/ServeStack.postman_collection.json` (complete end-to-end endpoint suite)
- **Jira Plan & Import CSV:** `jira/JIRA_BOARD_PLAN.md` & `jira/servestack-jira-cloud-import.csv`
