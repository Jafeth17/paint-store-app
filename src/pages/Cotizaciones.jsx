import { useState, useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import { listar as listarCotizaciones } from '../api/cotizaciones';
import { listar as listarClientes } from '../api/clientes';
import { listar as listarSucursales } from '../api/sucursales';
import { listar as listarProductos } from '../api/productos';
import { crear } from '../api/cotizaciones';
import Card from '../components/ui/Card';
import Button from '../components/ui/Button';
import Table from '../components/ui/Table';
import Pagination from '../components/ui/Pagination';
import Spinner from '../components/ui/Spinner';
import StatusBadge from '../components/ui/StatusBadge';
import { usePagination } from '../hooks/usePagination';
import { formatoLempiras } from '../utils/formatoMoneda';
import { useAuth } from '../context/AuthContext';
import { FileText, Plus, Eye } from 'lucide-react';

/** Debounce en ms para buscar productos */
const DEBOUNCE_MS = 300;

export default function Cotizaciones() {
  const { usuario } = useAuth();
  const esAdmin = usuario?.rol === 'administrador';
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [filtroCliente, setFiltroCliente] = useState('');
  const [filtroEstado, setFiltroEstado] = useState('');
  const [filtroSucursal, setFiltroSucursal] = useState('');
  const [modalCrear, setModalCrear] = useState(false);
  const [clientes, setClientes] = useState([]);
  const [sucursales, setSucursales] = useState([]);
  const [formClienteId, setFormClienteId] = useState('');
  const [formSucursalId, setFormSucursalId] = useState('1');
  const [formEmpleadoId, setFormEmpleadoId] = useState('');
  const [itemsForm, setItemsForm] = useState([]);
  const [buscarProducto, setBuscarProducto] = useState('');
  const [resultadosBusqueda, setResultadosBusqueda] = useState([]);
  const [buscandoProductos, setBuscandoProductos] = useState(false);
  const [empleados, setEmpleados] = useState([]);
  const [guardando, setGuardando] = useState(false);
  const debounceRef = useRef(null);
  const buscarInputRef = useRef(null);

  const cargar = () => {
    setLoading(true);
    const filtros = {};
    if (filtroCliente) filtros.cliente_id = filtroCliente;
    if (filtroEstado) filtros.estado = filtroEstado;
    if (esAdmin && filtroSucursal) filtros.sucursal_id = filtroSucursal;
    listarCotizaciones(filtros)
      .then(setItems)
      .catch((err) => {
        setError(err.message);
        setItems([]);
      })
      .finally(() => setLoading(false));
  };

  useEffect(cargar, [filtroCliente, filtroEstado, filtroSucursal, esAdmin]);
  useEffect(() => {
    listarClientes().then(setClientes).catch(() => setClientes([]));
  }, []);
  useEffect(() => {
    listarSucursales().then(setSucursales).catch(() => setSucursales([]));
  }, []);
  useEffect(() => {
    import('../api/empleados').then((api) =>
      api.listar().then(setEmpleados).catch(() => setEmpleados([]))
    );
  }, []);

  useEffect(() => {
    if (!usuario) return;
    if (!esAdmin) {
      setFormSucursalId('1');
      setFiltroSucursal('');
    }
  }, [usuario, esAdmin]);

  // Búsqueda de productos con debounce (solo cuando modal abierto)
  useEffect(() => {
    if (!modalCrear) return;
    if (debounceRef.current) clearTimeout(debounceRef.current);
    const q = buscarProducto.trim();
    if (!q || q.length < 2) {
      setResultadosBusqueda([]);
      setBuscandoProductos(false);
      return;
    }
    setBuscandoProductos(true);
    debounceRef.current = setTimeout(() => {
      listarProductos({ buscar: q })
        .then((list) => {
          setResultadosBusqueda(list.filter((p) => !itemsForm.some((i) => i.producto_id === p.id)));
        })
        .catch(() => setResultadosBusqueda([]))
        .finally(() => setBuscandoProductos(false));
      debounceRef.current = null;
    }, DEBOUNCE_MS);
    return () => {
      if (debounceRef.current) clearTimeout(debounceRef.current);
    };
  }, [buscarProducto, modalCrear, itemsForm.length]);

  const abrirCrear = () => {
    setFormClienteId('');
    setFormSucursalId(
      esAdmin ? (sucursales[0]?.id ? String(sucursales[0].id) : '1') : '1'
    );
    setFormEmpleadoId('');
    setItemsForm([]);
    setBuscarProducto('');
    setResultadosBusqueda([]);
    setModalCrear(true);
    setTimeout(() => buscarInputRef.current?.focus(), 100);
  };

  const cerrarModal = () => {
    setModalCrear(false);
    setItemsForm([]);
    setBuscarProducto('');
    setResultadosBusqueda([]);
  };

  const agregarProducto = (prod, cantidad = 1) => {
    const cant = parseFloat(cantidad) || 1;
    if (cant <= 0) return;
    if (itemsForm.some((i) => i.producto_id === prod.id)) return;
    setItemsForm((prev) => [...prev, { producto_id: prod.id, cantidad: cant, nombre: prod.nombre ?? `Producto ${prod.id}` }]);
    setBuscarProducto('');
    setResultadosBusqueda([]);
    buscarInputRef.current?.focus();
  };

  const quitarItem = (idx) => {
    setItemsForm((prev) => prev.filter((_, i) => i !== idx));
  };

  const actualizarCantidad = (idx, nuevaCantidad) => {
    const n = parseFloat(nuevaCantidad);
    if (Number.isNaN(n) || n < 0.01) return;
    setItemsForm((prev) => prev.map((it, i) => (i === idx ? { ...it, cantidad: n } : it)));
  };

  const enviarCrear = (e) => {
    e.preventDefault();
    if (itemsForm.length === 0) {
      setError('Agregue al menos un producto.');
      return;
    }
    setGuardando(true);
    setError('');
    const body = {
      cliente_id: formClienteId ? Number(formClienteId) : undefined,
      sucursal_id: esAdmin ? (formSucursalId ? Number(formSucursalId) : 1) : 1,
      empleado_id: formEmpleadoId ? Number(formEmpleadoId) : undefined,
      items: itemsForm.map((i) => ({ producto_id: i.producto_id, cantidad: i.cantidad })),
    };
    crear(body)
      .then(() => {
        cerrarModal();
        cargar();
      })
      .catch((err) => setError(err.message))
      .finally(() => setGuardando(false));
  };

  const {
    paginatedData,
    totalItems,
    currentPage,
    pageSize,
    setPage,
    setPageSize,
  } = usePagination(items, 10);

  const columns = [
    { key: 'id', label: 'ID', render: (v) => v },
    { key: 'Cliente', label: 'Cliente', render: (v) => v?.nombre ?? '-' },
    { key: 'Sucursal', label: 'Sucursal', render: (v) => v?.nombre ?? '-' },
    { key: 'fecha', label: 'Fecha' },
    {
      key: 'estado',
      label: 'Estado',
      render: (v) => {
        const map = { borrador: 'warning', convertida: 'success', cancelada: 'danger' };
        return <StatusBadge variant={map[v] || 'neutral'} dot>{v}</StatusBadge>;
      },
    },
    { key: 'total', label: 'Total', render: (v) => formatoLempiras(v) },
    {
      key: 'acciones',
      label: 'Acciones',
      render: (_, row) => (
        <Link to={`/cotizaciones/${row.id}`} className="inline-flex items-center gap-1.5 text-sky-600 hover:text-sky-700 font-medium text-sm">
          <Eye size={14} />
          Ver
        </Link>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      <Card title="Cotizaciones" icon={FileText}>
        <div className="flex flex-wrap items-center gap-4 mb-6">
          <Button icon={Plus} onClick={abrirCrear}>Nueva cotización</Button>
          <div className="flex gap-2 items-center">
            <label className="text-sm text-slate-700">Cliente:</label>
            <select
              value={filtroCliente}
              onChange={(e) => setFiltroCliente(e.target.value)}
              className="px-3 py-2 border border-slate-300 rounded-lg text-sm focus:ring-2 focus:ring-sky-500"
            >
              <option value="">Todos</option>
              {clientes.map((c) => (
                <option key={c.id} value={c.id}>{c.nombre}</option>
              ))}
            </select>
          </div>
          <div className="flex gap-2 items-center">
            <label className="text-sm text-slate-700">Estado:</label>
            <select
              value={filtroEstado}
              onChange={(e) => setFiltroEstado(e.target.value)}
              className="px-3 py-2 border border-slate-300 rounded-lg text-sm focus:ring-2 focus:ring-sky-500"
            >
              <option value="">Todos</option>
              <option value="borrador">Borrador</option>
              <option value="convertida">Convertida</option>
            </select>
          </div>
          {esAdmin && (
            <div className="flex gap-2 items-center">
              <label className="text-sm text-slate-700">Sucursal:</label>
              <select
                value={filtroSucursal}
                onChange={(e) => setFiltroSucursal(e.target.value)}
                className="px-3 py-2 border border-slate-300 rounded-lg text-sm focus:ring-2 focus:ring-sky-500"
              >
                <option value="">Todas</option>
                {sucursales.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.nombre}
                  </option>
                ))}
              </select>
            </div>
          )}
        </div>
        {error && (
          <div className="mb-4 text-sm text-red-600 bg-red-50 border border-red-200 rounded-lg px-3 py-2">
            {error}
          </div>
        )}
        {loading ? (
          <div className="flex justify-center py-12">
            <Spinner className="h-10 w-10" />
          </div>
        ) : (
          <>
            <Table columns={columns} data={paginatedData} emptyMessage="No hay cotizaciones" />
            {items.length > 0 && (
              <Pagination
                totalItems={totalItems}
                currentPage={currentPage}
                pageSize={pageSize}
                onPageChange={setPage}
                onPageSizeChange={setPageSize}
              />
            )}
          </>
        )}
      </Card>

      {modalCrear && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 overflow-y-auto p-4"
          onClick={(e) => e.target === e.currentTarget && cerrarModal()}
        >
          <div
            className="bg-white rounded-xl shadow-xl w-full max-w-2xl max-h-[90vh] flex flex-col overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="px-6 py-4 border-b border-slate-200 shrink-0">
              <h3 className="text-lg font-semibold text-slate-800">Nueva cotización</h3>
            </div>

            <form onSubmit={enviarCrear} className="flex flex-col flex-1 min-h-0 overflow-hidden">
              <div className="px-6 py-4 space-y-4 shrink-0 border-b border-slate-100">
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-slate-700 mb-1">Cliente</label>
                    <select
                      value={formClienteId}
                      onChange={(e) => setFormClienteId(e.target.value)}
                      className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-sky-500 focus:border-sky-500 outline-none"
                    >
                      <option value="">— Opcional —</option>
                      {clientes.map((c) => (
                        <option key={c.id} value={c.id}>{c.nombre}</option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-slate-700 mb-1">Sucursal</label>
                    {esAdmin ? (
                      <select
                        value={formSucursalId}
                        onChange={(e) => setFormSucursalId(e.target.value)}
                        className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-sky-500 focus:border-sky-500 outline-none"
                      >
                        {sucursales.map((s) => (
                          <option key={s.id} value={s.id}>
                            {s.nombre}
                          </option>
                        ))}
                      </select>
                    ) : (
                      <div className="w-full px-3 py-2 border border-slate-200 rounded-lg bg-slate-50 text-sm text-slate-700">
                        {sucursales.find((s) => Number(s.id) === 1)?.nombre ?? 'Principal (sucursal 1)'}
                      </div>
                    )}
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-slate-700 mb-1">Empleado</label>
                    <select
                      value={formEmpleadoId}
                      onChange={(e) => setFormEmpleadoId(e.target.value)}
                      className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-sky-500 focus:border-sky-500 outline-none"
                    >
                      <option value="">— Opcional —</option>
                      {empleados.map((emp) => (
                        <option key={emp.id} value={emp.id}>{emp.nombre}</option>
                      ))}
                    </select>
                  </div>
                </div>
              </div>

              <div className="px-6 py-4 shrink-0">
                <label className="block text-sm font-medium text-slate-700 mb-2">
                  Agregar productos
                </label>
                <div className="relative">
                  <div className="relative">
                    <input
                      ref={buscarInputRef}
                      type="text"
                      placeholder="Buscar por nombre o código (mín. 2 caracteres)"
                      value={buscarProducto}
                      onChange={(e) => setBuscarProducto(e.target.value)}
                      className="w-full pl-4 pr-12 py-3 rounded-xl border border-slate-300 focus:ring-2 focus:ring-sky-500 focus:border-sky-500 outline-none"
                      autoComplete="off"
                    />
                    <span className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400">
                      <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                      </svg>
                    </span>
                  </div>
                  {buscarProducto.trim().length >= 2 && (
                    <div className="absolute left-0 right-0 top-full mt-1 bg-white border border-slate-200 rounded-xl shadow-lg overflow-hidden z-10 max-h-56 overflow-y-auto">
                      {buscandoProductos ? (
                        <div className="flex items-center justify-center py-8">
                          <Spinner className="h-8 w-8 text-sky-500" />
                        </div>
                      ) : resultadosBusqueda.length === 0 ? (
                        <p className="px-4 py-6 text-sm text-slate-500 text-center">
                          No se encontraron productos
                        </p>
                      ) : (
                        <ul className="py-2">
                          {resultadosBusqueda.map((p) => (
                            <li key={p.id}>
                              <button
                                type="button"
                                onClick={() => agregarProducto(p)}
                                className="w-full px-4 py-3 text-left hover:bg-sky-50 transition-colors flex justify-between items-center gap-2"
                              >
                                <div className="min-w-0">
                                  <span className="font-medium text-slate-800 truncate block">{p.nombre}</span>
                                  <span className="text-xs text-slate-500">{p.codigo ?? 'Sin código'}</span>
                                </div>
                                <span className="text-sky-600 text-sm shrink-0">+ Agregar</span>
                              </button>
                            </li>
                          ))}
                        </ul>
                      )}
                    </div>
                  )}
                </div>
                <p className="text-xs text-slate-500 mt-1">
                  Escriba para buscar y haga clic en el producto para agregarlo con cantidad 1. Ajuste la cantidad en la tabla.
                </p>
              </div>

              <div className="px-6 py-4 flex-1 min-h-0 overflow-auto">
                <h4 className="text-sm font-medium text-slate-700 mb-3">
                  Productos ({itemsForm.length})
                </h4>
                {itemsForm.length === 0 ? (
                  <div className="border-2 border-dashed border-slate-200 rounded-xl py-12 text-center text-slate-500 text-sm">
                    Busque y agregue productos arriba
                  </div>
                ) : (
                  <div className="border border-slate-200 rounded-xl overflow-hidden">
                    <table className="w-full text-sm">
                      <thead>
                        <tr className="bg-slate-50">
                          <th className="text-left px-4 py-3 font-medium text-slate-600">Producto</th>
                          <th className="text-right px-4 py-3 font-medium text-slate-600 w-40">Cantidad</th>
                          <th className="w-20"></th>
                        </tr>
                      </thead>
                      <tbody>
                        {itemsForm.map((it, idx) => (
                          <tr key={idx} className="border-t border-slate-100 hover:bg-slate-50/50">
                            <td className="px-4 py-3 font-medium text-slate-800">{it.nombre}</td>
                            <td className="px-4 py-2">
                              <div className="flex items-center justify-end gap-1">
                                <button
                                  type="button"
                                  onClick={() => actualizarCantidad(idx, Math.max(0.1, (it.cantidad || 1) - 1))}
                                  className="w-8 h-8 rounded-lg border border-slate-300 text-slate-600 hover:bg-slate-100 flex items-center justify-center font-medium"
                                  aria-label="Restar"
                                >
                                  −
                                </button>
                                <input
                                  type="number"
                                  min="0.1"
                                  step="0.1"
                                  value={it.cantidad}
                                  onChange={(e) => actualizarCantidad(idx, e.target.value)}
                                  className="w-20 px-2 py-1.5 text-center border border-slate-300 rounded-lg focus:ring-2 focus:ring-sky-500 focus:border-sky-500 outline-none"
                                />
                                <button
                                  type="button"
                                  onClick={() => actualizarCantidad(idx, (it.cantidad || 1) + 1)}
                                  className="w-8 h-8 rounded-lg border border-slate-300 text-slate-600 hover:bg-slate-100 flex items-center justify-center font-medium"
                                  aria-label="Sumar"
                                >
                                  +
                                </button>
                              </div>
                            </td>
                            <td>
                              <Button
                                type="button"
                                variant="ghost"
                                onClick={() => quitarItem(idx)}
                                className="text-red-600 hover:text-red-700 hover:bg-red-50"
                              >
                                Quitar
                              </Button>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>

              <div className="px-6 py-4 border-t border-slate-200 flex gap-3 justify-end shrink-0">
                <Button type="button" variant="secondary" onClick={cerrarModal}>
                  Cancelar
                </Button>
                <Button type="submit" disabled={guardando || itemsForm.length === 0}>
                  {guardando ? 'Guardando…' : 'Crear cotización'}
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
