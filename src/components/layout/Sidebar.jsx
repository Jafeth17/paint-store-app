import { NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import {
  LayoutDashboard,
  ShoppingCart,
  FileText,
  Receipt,
  Wallet,
  Package,
  Warehouse,
  Palette,
  Car,
  ClipboardList,
  ArrowLeftRight,
  Gift,
  Building2,
  Users,
  FolderTree,
  Store,
  Ruler,
  BadgeDollarSign,
  LogOut,
  Menu,
} from 'lucide-react';

const navGroups = [
  {
    label: 'Ventas',
    items: [
      { to: '/', label: 'Dashboard', icon: LayoutDashboard },
      { to: '/pos', label: 'POS', icon: ShoppingCart },
      { to: '/cotizaciones', label: 'Cotizaciones', icon: FileText },
      { to: '/ventas', label: 'Ventas', icon: Receipt },
      { to: '/caja', label: 'Caja', icon: Wallet },
    ],
  },
  {
    label: 'Inventario',
    items: [
      { to: '/productos', label: 'Productos', icon: Package },
      { to: '/inventario', label: 'Inventario', icon: Warehouse },
      { to: '/formulas', label: 'Fórmulas', icon: Palette },
      { to: '/registro-colores', label: 'Colores Auto', icon: Car },
    ],
  },
  {
    label: 'Compras',
    items: [
      { to: '/pedidos-compra', label: 'Pedidos compra', icon: ClipboardList },
      { to: '/transferencias', label: 'Transferencias', icon: ArrowLeftRight },
      { to: '/donaciones', label: 'Donaciones', icon: Gift },
    ],
  },
  {
    label: 'Catálogo',
    items: [
      { to: '/proveedores', label: 'Proveedores', icon: Building2 },
      { to: '/clientes', label: 'Clientes', icon: Users },
      { to: '/categorias', label: 'Categorías', icon: FolderTree },
      { to: '/sucursales', label: 'Sucursales', icon: Store },
      { to: '/unidades-medida', label: 'Unidades', icon: Ruler },
      { to: '/listas-precios', label: 'Listas precios', icon: BadgeDollarSign },
    ],
  },
];

export default function Sidebar({ open, onToggle }) {
  const { usuario, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login', { replace: true });
  };

  return (
    <>
      {open && (
        <div
          className="fixed inset-0 bg-black/50 z-30 lg:hidden"
          onClick={onToggle}
          aria-hidden="true"
        />
      )}
      <aside
        className={`fixed lg:static inset-y-0 left-0 z-40 bg-white border-r border-slate-200 flex flex-col transition-all duration-200 ease-in-out lg:transition-none ${
          open ? 'translate-x-0 w-64' : '-translate-x-full lg:translate-x-0 lg:w-16'
        }`}
      >
        <div className="flex items-center h-14 px-4 border-b border-slate-200 shrink-0">
          <button
            type="button"
            onClick={onToggle}
            className="p-2 -ml-2 rounded-lg hover:bg-slate-100 text-slate-600"
            aria-label="Toggle sidebar"
          >
            <Menu size={20} />
          </button>
          {open && (
            <span className="ml-2 font-semibold text-slate-800 truncate">Paint Store ERP</span>
          )}
        </div>
        <nav className="flex-1 overflow-y-auto py-2 px-2">
          {navGroups.map((group) => (
            <div key={group.label}>
              {open && (
                <p className="text-[10px] uppercase tracking-wider text-slate-400 font-semibold px-3 pt-4 pb-1">
                  {group.label}
                </p>
              )}
              {!open && <div className="my-1 mx-2 border-t border-slate-100" />}
              <div className="space-y-0.5">
                {group.items.map(({ to, label, icon: Icon }) => (
                  <NavLink
                    key={to}
                    to={to}
                    end={to === '/'}
                    className={({ isActive }) =>
                      `flex items-center gap-3 px-3 py-2 rounded-lg transition-colors ${
                        isActive
                          ? 'bg-sky-50 text-sky-700 font-medium'
                          : 'text-slate-600 hover:bg-slate-100'
                      } ${!open ? 'justify-center' : ''}`
                    }
                    title={!open ? label : undefined}
                  >
                    <Icon size={18} className="shrink-0" />
                    {open && <span className="truncate text-sm">{label}</span>}
                  </NavLink>
                ))}
              </div>
            </div>
          ))}
        </nav>
        <div className="p-2 border-t border-slate-200">
          {open && usuario && (
            <p className="text-xs text-slate-500 truncate px-3 mb-2">
              {usuario.Empleado?.nombre || usuario.empleado?.nombre || usuario.email}
            </p>
          )}
          <button
            type="button"
            onClick={handleLogout}
            className={`flex items-center gap-3 w-full px-3 py-2 rounded-lg text-slate-600 hover:bg-red-50 hover:text-red-600 transition-colors ${
              !open ? 'justify-center' : ''
            }`}
            title={!open ? 'Salir' : undefined}
          >
            <LogOut size={18} className="shrink-0" />
            {open && <span className="text-sm">Salir</span>}
          </button>
        </div>
      </aside>
    </>
  );
}
