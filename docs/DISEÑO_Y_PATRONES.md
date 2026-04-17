# Design System & Patterns - Paint Store Frontend

## Color Palette

- **Grays:** slate/zinc (neutral backgrounds, text)
- **Primary accent:** sky-500/600 (#0ea5e9)
- **Secondary accent:** teal-500/600 (#14b8a6)
- **Error:** red-500/600
- **Warning:** amber-500/600

## Typography

- **Font:** Inter (Google Fonts)
- **Alternative:** DM Sans
- Headings: font-semibold
- Body: font-normal

## Layout

- **Sidebar:** collapsible on desktop, hamburger menu on mobile
- **Header:** page title
- **Content:** generous padding, cards with subtle borders

## Component Structure

```
components/
├── layout/     # Layout, Sidebar, Header
├── ui/         # Button, Input, Card, Table, Spinner
└── formulas/   # TablaColorantes (domain-specific)
```

## Naming Conventions

- **Files:** PascalCase for components (Productos.jsx), camelCase for utilities
- **Routes:** /login, /, /productos, /productos/:id, /formulas, /formulas/:id, /inventario, /proveedores, /clientes, /cotizaciones, /ventas, /caja, /donaciones, /pedidos-compra, /transferencias, /categorias, /sucursales, /unidades-medida, /listas-precios
- **API:** modules in src/api/ with functions that return `datos`

## State Patterns

- **AuthContext:** usuario, token, loading, login(), logout()
- **Pages:** useState for data, useEffect for fetching, local loading and error state
- **Protected routes:** ProtectedRoute redirects to /login if no token

## Currency

- **Format:** Lempiras (L.). Use `formatoLempiras(valor)` from `src/utils/formatoMoneda.js` for monetary values.
- **Symbol:** L.

## UI Components

- **Button:** variant (primary, secondary, outline, ghost)
- **Input:** label, optional error
- **Card:** optional title, children
- **Table:** columns (key, label, render?), data, onRowClick?, emptyMessage
- **Spinner:** loading indicator
