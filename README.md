# Paint Store App

Modern React SPA for a retail ERP system. Features a complete back-office interface with POS, inventory management, sales workflow, cash register, purchasing, and color formula management. Built to pair with the [Paint Store API](https://github.com/Jafeth17/paint-store-api).

## Tech Stack

- **UI:** React 19
- **Build:** Vite 7
- **Styling:** Tailwind CSS v4 + PostCSS
- **Routing:** React Router 7
- **HTTP Client:** Axios
- **Icons:** Lucide React
- **Linting:** ESLint 9 (flat config)

## Features

- **Point of Sale (POS)** — multi-tab draft system with localStorage persistence, product search, quantity controls, and payment modal (cash/card with change calculation)
- **Sales workflow** — create quotes, convert to sales with stock validation and automatic cash register entries
- **Inventory management** — per-branch stock view, low-stock alerts, manual adjustments
- **Cash register** — open/close with balance tracking, operational expenses, movement history
- **Purchasing** — create purchase orders, receive with quantity adjustments, PDF export
- **Inter-branch transfers** — create and confirm stock transfers between branches
- **Color formulas** — browse formulas with colorant tables, search by code
- **Automotive color registry** — per-vehicle records with formula scaling between presentation sizes
- **Master data** — CRUD for categories, units, price lists, suppliers, clients, branches
- **Donations** — register with optional file attachment
- **Role-based UI** — admin users can select branches; regular users are locked to their assigned branch
- **Responsive design** — collapsible sidebar on desktop, overlay menu on mobile
- **Centralized auth** — Context API with JWT stored in localStorage, automatic 401 redirect
- **Localized currency formatting** — Lempiras (L.) via Intl.NumberFormat

## Architecture

```
src/
├── api/              # Axios client + module-specific API functions
│   ├── client.js     # Shared axios instance with auth interceptor
│   ├── productos.js  # Products API
│   ├── ventas.js     # Sales API
│   └── ...           # 20 API modules
├── components/
│   ├── layout/       # Layout, Sidebar (collapsible), Header
│   ├── ui/           # Button, Input, Card, Table, Pagination,
│   │                 # Spinner, StatusBadge, PaymentModal, ConfirmDialog
│   └── formulas/     # TablaColorantes (domain-specific)
├── context/          # AuthContext (login, logout, user state)
├── hooks/            # useAuth, usePagination
├── pages/            # 24 page components (Login, Dashboard, POS, etc.)
├── routes/           # Route definitions with protected layout
├── styles/           # Tailwind v4 entry + Inter font
└── utils/            # Currency formatting
```

## Getting Started

### Prerequisites

- Node.js 18+
- [Paint Store API](https://github.com/Jafeth17/paint-store-api) running

### Setup

```bash
# Install dependencies
npm install

# Copy environment config
cp .env.example .env
# Edit .env if your API runs on a different port
```

### Run

```bash
# Development
npm run dev
# App starts on http://localhost:5173

# Production build
npm run build
npm run preview
```

### Environment Variables

| Variable | Description | Default |
|----------|-------------|---------|
| `VITE_API_BASE_URL` | API base URL | `http://localhost:4001/api` |

The Vite dev server also proxies `/api` requests to `http://localhost:3000` via `vite.config.js`.

### Demo Credentials

- **Email:** admin@demo.com
- **Password:** admin123

## Design System

- **Primary:** Sky 500/600
- **Secondary:** Teal 500/600
- **Neutrals:** Slate/Zinc
- **Font:** Inter (Google Fonts)
- **Icons:** Lucide React (tree-shakeable, ~200B each)
- **Components:** Button (4 variants), Input, Card, Table, StatusBadge, PaymentModal

See [docs/DISEÑO_Y_PATRONES.md](docs/DISEÑO_Y_PATRONES.md) for the full design system documentation.

## License

UNLICENSED — This is a portfolio project.
