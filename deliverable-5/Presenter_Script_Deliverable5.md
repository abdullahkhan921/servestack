# ServeStack — Recorded Presentation Script (Deliverable 5 · 100% Docker, 4 Isolated Portals & Gemini AI)

**Total Target Length:** ~9–10 Minutes (~3 minutes per group member)  
**Setup Tip Before Recording:**
- **Option A (Live Cloud Docker — 100% Docker on Render):** Open [https://servestack-web.onrender.com/](https://servestack-web.onrender.com/) and [https://servestack-api-docker.onrender.com/api/docs](https://servestack-api-docker.onrender.com/api/docs) 1 minute before recording so both Render Docker containers wake up.
- **Option B (Local Docker Desktop — Zero Cold Start!):** Run `docker compose ps` in terminal to show all 3 running containers (`servestack-postgres`, `servestack-backend`, `servestack-frontend`), and demo live on `http://localhost:8080`.

---

## Part 1 — Hammad Mehmood (`241795`) · Group Representative (~3 min)
**Slides 1, 3, 4, 5, 7, 9, 10 (Kitchen Operations & Accept/Reject)**

- **Slide 1 (Title):**
  > *"Assalam-o-Alaikum Sir. I am Hammad Mehmood, Roll Number 241795, Group Representative for ServeStack, joined by Muhammad Abdullah Khan (241921) and Muhammad Zunoorain Haider (241918). Today we present our 100% Dockerized, role-based fast-food ordering, kitchen operations, and inventory management system — deployed exclusively through Docker with four strictly isolated portals: Customer, Manager, Kitchen, and Rider."*
- **Slides 3–5 (Problem, Objectives, Related Systems & Workflow):**
  > *"Fast-food restaurants struggle with fragmented ordering, 20–30% aggregator commissions, manual stockouts, mixed staff/manager privileges, and non-containerized deployments. ServeStack unites every workflow inside a 3-container Docker stack with strict JWT + RBAC isolation, automated Qty < 5 reorders, local wallets + Stripe, live Google Gemini AI assistance, and pre-trained BERT recommendations."*
- **Slide 7 (RBAC Live Demo — 4-Tab Login & 403 Guards):**
  > *(Show `/login` and try opening `/manager` or `/kitchen` signed out)* *"Notice how ServeStack enforces strict four-portal RBAC on both backend and frontend: guests on `/` see ONLY Customer links; our `/login` screen provides four separate tabs (`Customer`, `Manager`, `Kitchen`, `Rider`) with role-mismatch rejection; and crossing between `/manager`, `/kitchen`, and `/rider` is blocked with HTTP 403 both in React and in NestJS `@Roles(...)` guards."*
- **Slides 9–10 (Isolated Manager Portal vs. Isolated Kitchen Operations Portal):**
  > *(Log in as `admin@servestack.pk` / `Admin123!`, then as `staff@servestack.pk` / `Staff123!`)* *"As requested, Manager and Kitchen are completely separated. The Manager Portal (`/manager`) shows read-only revenue and order figures, Weekly/Monthly/Yearly Recharts analytics, Best/Worst products, and the full **Menu Editor** (to edit prices, categories, descriptions, images, and availability) — while being blocked from `/kitchen`. Conversely, when a customer places a payment-authorized order, it routes exclusively to the **Kitchen Operations Portal (`/kitchen`)**, where kitchen staff Accept or Reject orders with a reason, progress the 5-stage prep board, and dispatch riders — with zero access to the menu catalog or financial figures. Now Abdullah will present the Docker Architecture, Customer Portal, Inventory Auto-Reorder, and QA Test Cases."*

---

## Part 2 — Muhammad Abdullah Khan (`241921`) (~3 min)
**Slides 6, 8, 12, 13**

- **Slide 6 (100% Containerized Three-Tier Docker Architecture):**
  > *"Assalam-o-Alaikum Sir. I am Muhammad Abdullah Khan, Roll Number 241921. ServeStack runs 100% inside Docker — both frontend and backend, with zero Vercel anywhere. Our `frontend/Dockerfile` compiles React into `nginx:1.27-alpine` with `/api/` reverse-proxying and SPA `try_files`; our `backend/Dockerfile` builds and runs our 16-module NestJS API with healthchecks and auto-seeding; and `postgres:16-alpine` locally (plus Neon Cloud PostgreSQL in production) stores 15 normalized relational tables."*
- **Slide 8 (Dedicated Customer Portal):**
  > *(Show `/`)* *"Here is the Customer Portal — notice zero Manager, Kitchen, or Rider tabs are exposed. Customers browse 10 live categories and 19 items, switch Delivery/Pick-Up branches, view BERT-ranked recommendations, apply promo codes like `PIZZA20` in the Cart Drawer, or order via WhatsApp."*
- **Slide 12 (Manager Menu Editor, Inventory Auto-Reorder `< 5`, Full CRUD & Swagger):**
  > *(Show `/manager` Menu Editor & Inventory tab + `/api/docs`)* *"Managers can edit any menu item live from `/manager`, and ingredients below 5 units are flagged red `Low (<5)` and automatically trigger supplier Purchase Orders; clicking Receive atomically replenishes stock in PostgreSQL. All CRUD modules — including HTTP 409 dependency-protected Categories and immutable order price snapshots — are documented live on Swagger at `https://servestack-api-docker.onrender.com/api/docs`."*
- **Slide 13 (Frontend, Backend, RBAC, AI & Docker QA):**
  > *"We verified 16 Frontend/RBAC/AI test cases, 16 Backend/Docker/Security test cases, and 5 Jest automated unit suites (11/11 tests passing, including `chatbot.service.spec.ts`) — achieving a 100% pass rate across all containers and zero console errors. Now Zunoorain will present Payments, the Dedicated Rider Portal, Live Google Gemini AI & BERT NLP, and 100% Docker Deployment."*

---

## Part 3 — Muhammad Zunoorain Haider (`241918`) (~3 min)
**Slides 10 (Wallet Modal), 11, 14, 15, 16**

- **Slide 10 (Stripe, JazzCash & EasyPaisa Checkout):**
  > *"Assalam-o-Alaikum Sir. I am Muhammad Zunoorain Haider, Roll Number 241918. At checkout, we integrated Stripe PaymentIntents alongside a branded JazzCash & EasyPaisa modal with official emblems, 11-digit `03XX-XXXXXXX` and 4-digit MPIN validation, `JC-`/`EP-` receipts, printable thermal slips, and a rigged `0300-0000000` test case proving 'Payment Failed: Insufficient Balance' handling — and only payment-authorized orders enter the Kitchen queue."*
- **Slide 11 (Dedicated Rider Portal, Live Gemini AI Assistant, Tracking & BERT Reviews):**
  > *(Sign in as `rider@servestack.pk` / `Rider123!` and open the floating AI Assistant on `/`)* *"Riders sign into an isolated emerald Rider Delivery Portal (`/rider`), fetching only their assigned deliveries via `/api/orders/rider-deliveries`, broadcasting live GPS coordinates, opening Google Maps routes, and marking deliveries Delivered. Customers track progress and re-order in one click on `/track`, chat with our **real Google Gemini AI Assistant** (`POST /api/chat`, `gemini-3.5-flash-lite`) grounded in live PostgreSQL menu, promo, and order data, and submit 1–5 star reviews scored by pre-trained BERT (`nlptown/bert-base-multilingual-uncased-sentiment`) to drive personalized recommendations."*
- **Slide 14 (100% Docker Deployment — Zero Vercel):**
  > *(Show `docker compose ps` + `https://servestack-web.onrender.com/` + `https://servestack-api-docker.onrender.com/api/health`)* *"Following your instruction, we permanently deleted Vercel and deployed BOTH frontend and backend exclusively via Docker: locally via `docker compose up -d --build` (3 healthy containers on port 8080) and live in the cloud via two Render Docker services — `servestack-web` (`frontend/Dockerfile`) and `servestack-api-docker` (`backend/Dockerfile`) — backed by Neon PostgreSQL and 29/29 completed Jira tickets."*
- **Slides 15–16 (Conclusion, Learnings & Future Work):**
  > *"In conclusion, ServeStack solves fragmented ordering, mixed portal privileges, stockouts, and environment drift through one 100% Dockerized four-portal platform with live Gemini AI and BERT intelligence. We gained deep practical skills in strict RBAC, multi-container Docker/Nginx networking, ACID transactions, and LLM + NLP grounding, and plan to add live Safepay webhooks, WebSockets, and React Native apps next. Thank you, Sir!"*
