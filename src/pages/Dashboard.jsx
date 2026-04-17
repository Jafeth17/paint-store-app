import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { listar as listarProductos } from '../api/productos';
import { buscar as buscarFormulas } from '../api/formulas';
import { bajoStock } from '../api/inventario';
import { listar as listarVentas } from '../api/ventas';
import { listar as listarCotizaciones } from '../api/cotizaciones';
import { estado as estadoCaja } from '../api/caja';
import { useAuth } from '../context/AuthContext';
import { formatoLempiras } from '../utils/formatoMoneda';
import {
  Receipt,
  Wallet,
  FileText,
  AlertTriangle,
  ShoppingCart,
  Warehouse,
  ClipboardList,
  Car,
  Package,
  Palette,
} from 'lucide-react';

const SUCURSAL_DEFAULT = 1;
const DASH_SUCURSAL_KEY = 'inventario_admin_sucursal_id';

export default function Dashboard() {
  const { usuario } = useAuth();
  const esAdmin = usuario?.rol === 'administrador';
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState({
    ventasHoy: 0,
    totalVentasHoy: 0,
    cajaAbierta: null,
    efectivoActual: 0,
    cotizPendientes: 0,
    bajoStockCount: 0,
  });
  const [ventasRecientes, setVentasRecientes] = useState([]);

  useEffect(() => {
    let sucId = SUCURSAL_DEFAULT;
    if (esAdmin) {
      try {
        const raw = localStorage.getItem(DASH_SUCURSAL_KEY);
        const n = raw ? parseInt(raw, 10) : NaN;
        if (!Number.isNaN(n) && n >= 1) sucId = n;
      } catch { /* ignore */ }
    }

    const hoy = new Date().toISOString().split('T')[0];

    const load = async () => {
      try {
        const [ventas, cotizaciones, bajo, caja] = await Promise.allSettled([
          listarVentas({ fecha: hoy }),
          listarCotizaciones({ estado: 'borrador' }),
          bajoStock(sucId),
          estadoCaja(sucId),
        ]);

        const ventasData = ventas.status === 'fulfilled' ? ventas.value : [];
        const cotizData = cotizaciones.status === 'fulfilled' ? cotizaciones.value : [];
        const bajoData = bajo.status === 'fulfilled' ? bajo.value : [];
        const cajaData = caja.status === 'fulfilled' ? caja.value : null;

        setStats({
          ventasHoy: ventasData.length,
          totalVentasHoy: ventasData.reduce((s, v) => s + (parseFloat(v.total) || 0), 0),
          cajaAbierta: cajaData?.caja != null,
          efectivoActual: parseFloat(cajaData?.efectivo_actual) || 0,
          cotizPendientes: cotizData.length,
          bajoStockCount: bajoData.length,
        });
        setVentasRecientes(ventasData.slice(0, 5));
      } catch {
        // stats stay at defaults
      } finally {
        setLoading(false);
      }
    };
    load();
  }, [esAdmin]);

  const statCards = [
    {
      title: 'Ventas hoy',
      value: stats.ventasHoy,
      sub: formatoLempiras(stats.totalVentasHoy),
      icon: Receipt,
      color: 'text-sky-600 bg-sky-50',
      border: 'border-sky-200',
    },
    {
      title: 'Caja',
      value: stats.cajaAbierta ? 'Abierta' : 'Cerrada',
      sub: stats.cajaAbierta ? formatoLempiras(stats.efectivoActual) : '—',
      icon: Wallet,
      color: stats.cajaAbierta ? 'text-emerald-600 bg-emerald-50' : 'text-slate-500 bg-slate-50',
      border: stats.cajaAbierta ? 'border-emerald-200' : 'border-slate-200',
    },
    {
      title: 'Cotizaciones pendientes',
      value: stats.cotizPendientes,
      sub: 'borradores',
      icon: FileText,
      color: stats.cotizPendientes > 0 ? 'text-amber-600 bg-amber-50' : 'text-slate-500 bg-slate-50',
      border: stats.cotizPendientes > 0 ? 'border-amber-200' : 'border-slate-200',
    },
    {
      title: 'Bajo stock',
      value: stats.bajoStockCount,
      sub: 'productos',
      icon: AlertTriangle,
      color: stats.bajoStockCount > 0 ? 'text-red-600 bg-red-50' : 'text-slate-500 bg-slate-50',
      border: stats.bajoStockCount > 0 ? 'border-red-200' : 'border-slate-200',
    },
  ];

  const quickLinks = [
    { to: '/pos', label: 'Punto de Venta', icon: ShoppingCart, color: 'bg-sky-600 hover:bg-sky-700' },
    { to: '/cotizaciones', label: 'Cotizaciones', icon: FileText, color: 'bg-teal-600 hover:bg-teal-700' },
    { to: '/inventario', label: 'Inventario', icon: Warehouse, color: 'bg-slate-600 hover:bg-slate-700' },
    { to: '/caja', label: 'Caja', icon: Wallet, color: 'bg-emerald-600 hover:bg-emerald-700' },
    { to: '/pedidos-compra', label: 'Pedidos compra', icon: ClipboardList, color: 'bg-indigo-600 hover:bg-indigo-700' },
    { to: '/registro-colores', label: 'Colores Auto', icon: Car, color: 'bg-amber-600 hover:bg-amber-700' },
  ];

  if (loading) {
    return (
      <div className="space-y-6">
        <h2 className="text-xl font-semibold text-slate-800">Dashboard</h2>
        <div className="grid gap-4 grid-cols-2 lg:grid-cols-4">
          {[1, 2, 3, 4].map((i) => (
            <div key={i} className="h-28 bg-white rounded-xl border border-slate-200 animate-pulse" />
          ))}
        </div>
        <div className="grid gap-6 lg:grid-cols-2">
          <div className="h-64 bg-white rounded-xl border border-slate-200 animate-pulse" />
          <div className="h-64 bg-white rounded-xl border border-slate-200 animate-pulse" />
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <h2 className="text-xl font-semibold text-slate-800">Dashboard</h2>

      <div className="grid gap-4 grid-cols-2 lg:grid-cols-4">
        {statCards.map((c) => (
          <div key={c.title} className={`bg-white rounded-xl border ${c.border} p-5`}>
            <div className="flex items-center justify-between mb-3">
              <p className="text-sm font-medium text-slate-500">{c.title}</p>
              <div className={`w-9 h-9 rounded-lg flex items-center justify-center ${c.color}`}>
                <c.icon size={18} />
              </div>
            </div>
            <p className="text-2xl font-bold text-slate-800">{c.value}</p>
            <p className="text-xs text-slate-400 mt-0.5">{c.sub}</p>
          </div>
        ))}
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
          <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between">
            <h3 className="text-sm font-semibold text-slate-700">Ventas recientes</h3>
            <Link to="/ventas" className="text-xs text-sky-600 hover:text-sky-700 font-medium">
              Ver todas
            </Link>
          </div>
          <div className="p-0">
            {ventasRecientes.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-10 text-slate-400">
                <Receipt size={32} className="mb-2" />
                <p className="text-sm">Sin ventas hoy</p>
              </div>
            ) : (
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-slate-100">
                    <th className="text-left text-xs font-medium text-slate-500 px-6 py-2.5">ID</th>
                    <th className="text-left text-xs font-medium text-slate-500 px-6 py-2.5">Cliente</th>
                    <th className="text-right text-xs font-medium text-slate-500 px-6 py-2.5">Total</th>
                  </tr>
                </thead>
                <tbody>
                  {ventasRecientes.map((v) => (
                    <tr key={v.id} className="border-b border-slate-50 hover:bg-slate-50/50">
                      <td className="px-6 py-2.5 text-slate-600">#{v.id}</td>
                      <td className="px-6 py-2.5 text-slate-700">{v.Cliente?.nombre || '—'}</td>
                      <td className="px-6 py-2.5 text-right font-medium text-slate-800">
                        {formatoLempiras(v.total)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        </div>

        <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
          <div className="px-6 py-4 border-b border-slate-100">
            <h3 className="text-sm font-semibold text-slate-700">Accesos rápidos</h3>
          </div>
          <div className="p-6">
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
              {quickLinks.map((l) => (
                <Link
                  key={l.to}
                  to={l.to}
                  className={`flex flex-col items-center gap-2 px-4 py-4 rounded-xl text-white transition-colors ${l.color}`}
                >
                  <l.icon size={22} />
                  <span className="text-xs font-medium text-center leading-tight">{l.label}</span>
                </Link>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
