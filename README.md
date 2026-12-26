# ServeStack — Full-Stack Fast-Food Ordering, POS & Inventory Management System

**Course:** Full Stack Web Development Lab (CS-301L) — Air University Islamabad Campus (Fall 2026)  
**Instructor:** Sir. Hafiz Obaidullah Khan  
**Jira Board:** https://students-team-fs5bg5hy.atlassian.net/jira/software/projects/SS/boards/3  
**Group Members:**
- **Hammad Mehmood** (`241795`) — Team Lead, Auth/RBAC, Orders & POS, Restaurant Panel, Admin Reports & Analytics
- **Muhammad Abdullah Khan** (`241921`) — Menu & Categories, Inventory & Auto-Reorder, Suppliers, Purchases, Expenses, Promotions, Database Schema
- **Muhammad Zunoorain Haider** (`241918`) — Rider Module & Live Tracking, Stripe Payments, Pre-trained BERT Reviews & Personalized Recommendations, In-App Chatbot, Google Maps

---

## Project Deliverables & Progress Sequence

> **Current Milestone:** **Deliverable 3 (Backend, Jira, GitHub)** & **Deliverable 4 (Cheezious-style React Frontend, Overhauled POS & JazzCash/EasyPaisa/Stripe Checkout)** are built and verified. Next: Live Neon/Supabase PostgreSQL connection (`SS-22`), Sprint 5 E2E QA (`SS-28`), and Cloud Deployment (`SS-29`).

| Deliverable | Scope | Repository Location | Status |
| :--- | :--- | :--- | :--- |
| **Deliverable 1** | Project Proposal & Figma Mockups | `docs/deliverable-1/` *(PDF upload pending)* | Completed |
| **Deliverable 2** | Project Requirement & Design Document (UML, ERD, Architecture) | `docs/deliverable-2/` *(PDF upload pending)* | Completed |
| **Deliverable 3** | Complete Backend (`NestJS + PostgreSQL + TypeORM`), Jira Board, GitHub Repo & Postman Collection | `backend/`, `jira/`, `postman/` | **Completed** |
| **Deliverable 4** | React + Bootstrap Cheezious-style Frontend (Storefront, POS + JazzCash/EasyPaisa/Stripe, Kitchen, Admin CRUD & Graphs, Rider Portal) | `frontend/` | **Completed (Ready for Live DB Sync)** |
| **Deliverable 5** | Live Cloud PostgreSQL Connection, End-to-End QA Testing, Security Audit & Deployment | `backend/`, `frontend/`, `postman/` | Remaining |

---

## Architecture & Tech Stack
- **Frontend:** React 18 + Vite + TypeScript + Bootstrap 5 + Recharts + Lucide Icons (Cheezious-inspired UI/UX for ServeStack)
- **Backend:** Node.js + **NestJS** (Modular REST API with `class-validator` DTOs, Swagger OpenAPI, Rate Limiting, Global Exception Filter)
- **Database:** **PostgreSQL** + **TypeORM** (supports Cloud PostgreSQL via `DATABASE_URL` on Neon/Supabase OR local PostgreSQL / Docker Compose)
- **Authentication:** **JWT** + Role-Based Access Control (`ADMIN`, `STAFF`, `RIDER`, `CUSTOMER`) with `bcryptjs` password hashing
- **Payments & Integrations:** **Stripe** PaymentIntents & Webhooks, **JazzCash & EasyPaisa** simulated mobile wallet gateway (`0300-0000000` Insufficient Balance demo + `JC-`/`EP-` receipts), Pre-trained **BERT** Sentiment Analysis (`nlptown/bert-base-multilingual-uncased-sentiment` with offline fallback), **Google Maps** Directions & Distance, **WhatsApp** Click-to-Chat, and **In-App Chatbot**

---

## Quick Start — Frontend (`http://localhost:5173`)
```bash
cd frontend
npm install
npm run dev
```
Open `http://localhost:5173` — works immediately in Interactive Preview Mode, and automatically switches to **Live NestJS API Connected** once the backend is running on `http://localhost:3000`.

---

## Quick Start (Connect Cloud PostgreSQL — Neon or Supabase)

1. **Create a free PostgreSQL database** on [Neon](https://neon.tech) or [Supabase](https://supabase.com) and copy your connection string (`postgresql://USER:PASSWORD@HOST:5432/DB?sslmode=require`).
2. **Configure environment variables:**
   ```bash
   cd backend
   copy .env.example .env
   ```
   Paste your `DATABASE_URL` into `backend/.env` and set a strong `JWT_SECRET`.
3. **Install dependencies & seed sample data:**
   ```bash
   npm install
   npm run seed
   ```
4. **Run the API server:**
   ```bash
   npm run start:dev
   ```
5. **Explore Interactive API Docs & Health Check:**
   - Swagger UI: `http://localhost:3000/api/docs`
   - Health / DB status: `http://localhost:3000/api/health`
   - Postman Collection: `postman/ServeStack.postman_collection.json`

### Demo Accounts (created by `npm run seed`)
| Role | Email | Password |
| :--- | :--- | :--- |
| Admin | `admin@servestack.pk` | `Admin123!` |
| Staff | `staff@servestack.pk` | `Staff123!` |
| Rider | `rider@servestack.pk` | `Rider123!` |
| Customer | `customer@servestack.pk` | `Customer123!` |

---

## Implemented Modules & Endpoints

| Module | Base Route | Key Capabilities |
| :--- | :--- | :--- |
| **Auth** | `/api/auth` | Register, Login (JWT), Current Profile (`/me`) |
| **Users** | `/api/users` | Admin CRUD, RBAC role assignment, safe deactivation |
| **Categories & Menu** | `/api/categories`, `/api/menu-items` | Full CRUD, search/filter, recipe-to-ingredient links |
| **Orders & POS** | `/api/orders`, `/api/order-items` | Server-side price lookup, unit-price snapshots, transactional creation, Accept/Reject panel, validated status transitions, Rider dispatch, Live Tracking, Re-order, WhatsApp handoff |
| **Rider Module** | `/api/riders` | Rider profiles, availability toggle, live GPS location updates, delivery status sync |
| **Inventory & Auto-Reorder** | `/api/inventory` | CRUD, stock adjustments, low-stock alerts (`qty < 5`), automatic purchase order generation |
| **Suppliers & Purchases** | `/api/suppliers`, `/api/purchases` | Searchable suppliers, transactional stock-updating purchases, receiving auto-reorders |
| **Expenses & Promotions** | `/api/expenses`, `/api/promotions` | Validated expenses (void instead of delete), percentage/fixed promo codes with date checks |
| **Stripe Payments** | `/api/payments` | Create PaymentIntent, Confirm, Refund, Webhook handler (auto-simulates if no Stripe key) |
| **Reviews (Pre-trained BERT)** | `/api/reviews` | 1–5 star ratings, Hugging Face BERT sentiment classification + local fallback, item summaries |
| **Recommendations** | `/api/recommendations` | Hybrid order-history co-occurrence + category affinity + BERT sentiment ranking |
| **In-App Chatbot** | `/api/chatbot` | Menu & price search, order tracking, deals, personalized suggestions, location, persistent history |
| **Google Maps** | `/api/maps/location` | Restaurant + customer coordinates, directions URL, embed URL, Haversine distance & ETA |
| **Admin Reports & Graphs** | `/api/reports` | Date-range sales/expenses/net profit, Weekly/Monthly/Yearly graph series, most-selling & worst-selling products |

---

## Daily GitHub Workflow (All 3 Group Members)

Each member works on their own feature branch and pushes daily commits:
- `hammad/orders-auth-reports` — Hammad Mehmood
- `abdullah/menu-inventory-db` — Muhammad Abdullah Khan
- `zunoorain/riders-stripe-ai-chatbot` — Muhammad Zunoorain Haider

```bash
git checkout -b <your-branch>
git add .
git commit -m "feat(<module>): <short description>"
git push origin <your-branch>
```

---

## Jira Board Setup
See `jira/JIRA_BOARD_PLAN.md` for the full team task breakdown across Sprints 1–5 and import `jira/servestack-jira-import.csv` directly in Jira (**Project Settings → External System Import → CSV**).

---

## Cloud Deployment (Free Tier: Neon + Render + Vercel)
1. **Database (Neon):** PostgreSQL already hosted on Neon (`DATABASE_URL` with `DB_SSL=true`).
2. **Backend (Render):** Import `abdullahkhan921/servestack` on [Render](https://render.com) using `render.yaml` (`rootDir: backend`, build `npm install && npm run build`, start `npm run start:prod`, health check `/api/health`) and set `DATABASE_URL` + `CORS_ORIGIN`.
3. **Frontend (Vercel):** Import `abdullahkhan921/servestack` on [Vercel](https://vercel.com) with `Root Directory: frontend` (`frontend/vercel.json` handles SPA route rewrites for `/pos`, `/admin`, `/track`, `/rider`) and set `VITE_API_BASE_URL=https://<your-render-url>/api`.

## Database Backup & Restore (`NFR-07`)
```bash
# Backup Neon PostgreSQL schema & data
pg_dump "$DATABASE_URL" --format=custom --file=servestack-backup.dump

# Restore to a PostgreSQL target
pg_restore --clean --if-exists --no-owner --dbname="$DATABASE_URL" servestack-backup.dump
```
