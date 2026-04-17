# Design System & Patterns - Paint Store Frontend

## Paleta de colores

- **Grises:** slate/zinc (fondos neutros, texto)
- **Acento primario:** sky-500/600 (#0ea5e9)
- **Acento secundario:** teal-500/600 (#14b8a6)
- **Error:** red-500/600
- **Advertencia:** amber-500/600

## Tipografía

- **Fuente:** Inter (Google Fonts)
- **Alternativa:** DM Sans
- Títulos: font-semibold
- Cuerpo: font-normal

## Layout

- **Sidebar:** colapsable en desktop, menú hamburguesa en móvil
- **Header:** título de página
- **Contenido:** padding generoso, cards con bordes sutiles

## Estructura de componentes

```
components/
├── layout/     # Layout, Sidebar, Header
├── ui/         # Button, Input, Card, Table, Spinner
└── formulas/   # TablaColorantes (específico)
```

## Convenciones de nombres

- **Archivos:** PascalCase para componentes (Productos.jsx), camelCase para utilidades
- **Rutas:** /login, /, /productos, /productos/:id, /formulas, /formulas/:id, /inventario, /proveedores, /clientes, /cotizaciones, /ventas, /caja, /donaciones, /pedidos-compra, /transferencias, /categorias, /sucursales, /unidades-medida, /listas-precios
- **API:** módulos en src/api/ con funciones que retornan `datos`

## Patrones de estado

- **AuthContext:** usuario, token, loading, login(), logout()
- **Páginas:** useState para datos, useEffect para fetch, loading y error locales
- **Rutas protegidas:** ProtectedRoute redirige a /login si no hay token

## Moneda

- **Formato:** Lempiras (L.). Usar `formatoLempiras(valor)` de `src/utils/formatoMoneda.js` para valores monetarios.
- **Símbolo:** L. (no Q).

## Componentes UI

- **Button:** variant (primary, secondary, outline, ghost)
- **Input:** label, error opcional
- **Card:** title opcional, children
- **Table:** columns (key, label, render?), data, onRowClick?, emptyMessage
- **Spinner:** indicador de carga
