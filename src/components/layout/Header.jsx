import { useLocation } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { Menu, User } from 'lucide-react';

const titles = {
  '/': 'Dashboard',
  '/productos': 'Productos',
  '/formulas': 'Fórmulas',
  '/inventario': 'Inventario',
  '/proveedores': 'Proveedores',
  '/clientes': 'Clientes',
  '/cotizaciones': 'Cotizaciones',
  '/ventas': 'Ventas',
  '/pos': 'Punto de Venta',
  '/caja': 'Caja',
  '/donaciones': 'Donaciones',
  '/pedidos-compra': 'Pedidos de Compra',
  '/transferencias': 'Transferencias',
  '/categorias': 'Categorías',
  '/sucursales': 'Sucursales',
  '/unidades-medida': 'Unidades de Medida',
  '/listas-precios': 'Listas de Precios',
  '/registro-colores': 'Colores Automotriz',
};

function getTitle(pathname) {
  if (pathname === '/') return 'Dashboard';
  if (pathname.startsWith('/productos/')) return 'Detalle de producto';
  if (pathname.startsWith('/formulas/')) return 'Detalle de fórmula';
  if (pathname.startsWith('/cotizaciones/')) return 'Detalle de cotización';
  if (pathname.startsWith('/ventas/')) return 'Detalle de venta';
  if (pathname.startsWith('/pedidos-compra/')) return 'Detalle de pedido';
  if (pathname.startsWith('/transferencias/')) return 'Detalle de transferencia';
  return titles[pathname] || pathname.slice(1).charAt(0).toUpperCase() + pathname.slice(2).replace(/-/g, ' ');
}

export default function Header({ onMenuClick }) {
  const { pathname } = useLocation();
  const { usuario } = useAuth();
  const title = getTitle(pathname);

  const nombreUsuario = usuario?.Empleado?.nombre || usuario?.empleado?.nombre || usuario?.email || '';
  const iniciales = nombreUsuario
    .split(' ')
    .slice(0, 2)
    .map((w) => w[0]?.toUpperCase() || '')
    .join('');

  return (
    <header className="h-14 shrink-0 flex items-center justify-between px-4 bg-white border-b border-slate-200">
      <div className="flex items-center min-w-0">
        <button
          type="button"
          onClick={onMenuClick}
          className="lg:hidden p-2 -ml-2 rounded-lg hover:bg-slate-100 text-slate-600 mr-2"
          aria-label="Menú"
        >
          <Menu size={20} />
        </button>
        <h1 className="text-lg font-semibold text-slate-800 truncate">{title}</h1>
      </div>
      {usuario && (
        <div className="flex items-center gap-2.5 ml-4 shrink-0">
          <div className="hidden sm:block text-right">
            <p className="text-sm font-medium text-slate-700 leading-tight truncate max-w-[160px]">{nombreUsuario}</p>
            <p className="text-[11px] text-slate-400 capitalize">{usuario.rol}</p>
          </div>
          <div className="w-8 h-8 rounded-full bg-sky-100 text-sky-700 flex items-center justify-center text-xs font-semibold">
            {iniciales || <User size={14} />}
          </div>
        </div>
      )}
    </header>
  );
}
