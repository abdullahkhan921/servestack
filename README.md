# ServeStack — Complete Full-Stack Fast-Food Ordering, POS & Inventory Management System

**Course:** CS-301L Full Stack Web Development Lab — Air University Islamabad Campus (Fall 2026)  
**Instructor:** Sir. Hafiz Obaidullah Khan  
**Deployment:** **100% Dockerized** (Local 3-Container `docker-compose.yml` + Cloud Docker Container on Render + Neon PostgreSQL)

### Live Production & Repository Links
| Resource | Live Link |
| :--- | :--- |
| **Live Docker Web App (Nginx Container on Render)** | https://servestack-web.onrender.com/ |
| **Live Docker REST API (NestJS Container on Render + Neon)** | https://servestack-api-docker.onrender.com/api/health |
| **Interactive Swagger OpenAPI Docs** | https://servestack-api-docker.onrender.com/api/docs |
| **GitHub Repository** | https://github.com/abdullahkhan921/servestack |
| **Jira Kanban Board (`29 / 29 Done`)** | https://students-team-fs5bg5hy.atlassian.net/jira/software/projects/SS/boards/3 |

### Group Members
- **Hammad Mehmood** (`241795`) — Group Representative, Auth/RBAC, Orders & POS Register, Kitchen Panel, Admin Sales Analytics & Graphs
- **Muhammad Abdullah Khan** (`241921`) — Menu & Categories CRUD, Inventory & Auto-Reorder (`Qty < 5`), Suppliers, Purchases, Expenses, Promotions, PostgreSQL & Docker Architecture
- **Muhammad Zunoorain Haider** (`241918`) — Rider Portal & Live GPS, Stripe + JazzCash/EasyPaisa Payments, Pre-trained BERT Reviews & Personalized Recommendations, In-App Chatbot, Google Maps

---

## Role-Based Access Control (RBAC) — Separate Dedicated Portals

ServeStack enforces strict JWT + Role-Based Access Control across both the **NestJS Backend** (`JwtAuthGuard` + `RolesGuard` + `@Roles()`) and the **React Frontend** (`ProtectedRoute` + role-isolated portal layouts + `/login` role verification):

| Portal | Allowed Role(s) | Route(s) | Dedicated Experience & Security |
| :--- | :--- | :--- | :--- |
| **Customer Portal** | Guest / `CUSTOMER` | `/`, `/track` | Storefront, Delivery/Pick-Up branches, Cart, Promos, Chatbot, Maps, Order Tracking & Re-order. Manager/POS/Rider links are hidden; unauthorized access to restricted routes displays a `403` guard. |
| **Manager Portal** | `ADMIN` (Manager) | `/manager`, `/pos` | Dedicated dark executive **Manager Portal** shell with Sales Graphs (Weekly/Monthly/Yearly), Best/Worst Products, Inventory Auto-Reorder (`< 5`), Full CRUD, and POS/Kitchen access. |
| **Staff POS Portal** | `STAFF` | `/pos` | Dedicated **Staff POS Portal** shell with POS Register, Cash Change, Stripe/JazzCash/EasyPaisa, Thermal Receipts, and Kitchen Accept/Reject board. Blocked (`403`) from `/manager`. |
| **Rider Delivery Portal** | `RIDER` | `/rider` | Dedicated emerald **Rider Delivery Portal** shell with Assigned Deliveries, Live GPS Broadcast, Maps navigation, and delivery status progression. Blocked (`403`) from `/manager` and `/pos`. |
| **Multi-Portal Login** | All Roles | `/login` | Separate **Customer**, **Manager / Staff**, and **Rider** login tabs (+ Customer Sign-Up) that verify role membership via JWT and automatically redirect each user to their assigned portal. |

---

## Quick Start — 1-Command Docker Deployment (Recommended)

Run the complete **3-container full-stack application** (PostgreSQL 16 + NestJS Backend + Nginx React Frontend) locally using Docker Compose:

```bash
git clone https://github.com/abdullahkhan921/servestack.git
cd servestack
docker compose up -d --build
```

- **Web Application (Nginx Frontend + `/api` Reverse Proxy):** `http://localhost:8080`
- **Backend REST API:** `http://localhost:3000/api/health`
- **Swagger OpenAPI Docs:** `http://localhost:3000/api/docs`
- **PostgreSQL 16 Container:** `localhost:5432` (auto-seeded on first startup via `backend/docker-entrypoint.sh`)
- **Stop Containers:** `docker compose down`

### Docker Files Included
- `backend/Dockerfile` — Multi-stage Node 20 Alpine NestJS production image + `HEALTHCHECK` + `docker-entrypoint.sh` auto-seed script
- `frontend/Dockerfile` & `frontend/nginx.conf.template` — Multi-stage Vite build served via `nginx:1.27-alpine` with dynamic `${PORT}`, SPA `try_files` routing, and `/api/` reverse proxy
- `docker-compose.yml` — Orchestrates `servestack-postgres`, `servestack-backend`, and `servestack-frontend` with health checks and persistent volume `servestack_pgdata`
- `render.yaml` — Cloud Docker Blueprint (`runtime: docker`) deploying both containers without Vercel

---

## Demo Accounts (Pre-Seeded in Docker & Cloud PostgreSQL)

| Portal / Role | Email | Password | Assigned Portal |
| :--- | :--- | :--- | :--- |
| **Manager (`ADMIN`)** | `admin@servestack.pk` | `Admin123!` | `/manager` + `/pos` |
| **Counter Staff (`STAFF`)** | `staff@servestack.pk` | `Staff123!` | `/pos` only |
| **Delivery Rider (`RIDER`)** | `rider@servestack.pk` | `Rider123!` | `/rider` only |
| **Customer (`CUSTOMER`)** | `customer@servestack.pk` | `Customer123!` | `/` & `/track` |

### Payment Gateway Testing (POS `/pos` & Cart Checkout)
- **JazzCash / EasyPaisa Success:** Any 11-digit `03XX-XXXXXXX` mobile number (e.g. `0301-1234567`) + 4-digit MPIN (`1234`) → `JC-`/`EP-` receipt & Printable Thermal Receipt.
- **JazzCash / EasyPaisa Failure Demo:** `0300-0000000` + any 4-digit MPIN → **"Payment Failed: Insufficient Balance"** alert.
- **Stripe:** Creates & confirms Stripe PaymentIntent (automatic test sandbox mode).

---

## Automated Testing
```bash
cd backend
npm test   # 4/4 Jest suites, 9/9 unit tests passing
```
- **Postman Collection:** `postman/ServeStack.postman_collection.json`
- **Jira Import & Plan:** `jira/JIRA_BOARD_PLAN.md`, `jira/servestack-jira-cloud-import.csv`
- **Deliverable 1 & 2 Docs:** `docs/deliverable-1/`, `docs/deliverable-2/`
