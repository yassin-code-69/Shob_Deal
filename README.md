# ShobDeal — Curated Wall Frames, Islamic Calligraphy & Bespoke Gifting

Full-stack e-commerce storefront and unified admin management portal built for **ShobDeal** (`shobdeal.bd`), separating **Frontend** and **Backend + Database** into independent directories while keeping Storefront and Admin routing unified inside a single Next.js application.

## Folder Structure

- `backend/` — Go REST API (`net/http`, JWT auth, bcrypt, SQLite via `modernc.org/sqlite`)
- `frontend/` — Next.js App Router, React, TypeScript, Tailwind CSS, Framer Motion (managed via `bun`)

## Running Locally

### 1. Start the Go Backend + SQLite Database (`:8080`)

```powershell
cd backend
go run ./cmd/server
```

On first boot, SQLite automatically migrates and seeds `backend/data/shobdeal.db` with ShobDeal categories, 10 curated products, sample orders, corporate inquiries, store settings, and the default admin account.

### 2. Start the Next.js Frontend (`:3000`)

```powershell
cd frontend
bun install
bun run dev
```

## Unified Routes

- **Storefront**: `http://localhost:3000`
  - `/shop` — Filterable & sortable catalog
  - `/products/[slug]` — Product configurator (frame finishes, dimensions, `"This is a gift"` presentation builder, WhatsApp & Checkout CTAs)
  - `/custom-gifting` — Corporate bulk & bespoke framing inquiry form
  - `/track-order` — Live order tracker
  - `/checkout` — Dhaka & nationwide checkout
- **Unified Admin Panel**: `http://localhost:3000/admin` (redirects to `/admin/login`)
  - Default credentials: `admin@shobdeal.bd` / `ShobDeal@2026`
