import { useState, useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import {
  listar as listarPedidos,
  crear,
  obtenerPorId,
} from '../api/pedidosCompra';
import { listar as listarProveedores } from '../api/proveedores';
import { listar as listarSucursales } from '../api/sucursales';
import { listar as listarProductos } from '../api/productos';
import Card from '../components/ui/Card';
import Button from '../components/ui/Button';
import Table from '../components/ui/Table';
import Pagination from '../components/ui/Pagination';
import Spinner from '../components/ui/Spinner';
import { usePagination } from '../hooks/usePagination';
import { ClipboardList, Plus } from 'lucide-react';
import StatusBadge from '../components/ui/StatusBadge';

const DEBOUNCE_MS = 300;

export default function PedidosCompra() {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [filtroProveedor, setFiltroProveedor] = useState('');
  const [filtroEstado, setFiltroEstado] = useState('');
  const [modalCrear, setModalCrear] = useState(false);
  const [proveedores, setProveedores] = useState([]);
  const [sucursales, setSucursales] = useState([]);
  const [formProveedorId, setFormProveedorId] = useState('');
  const [formSucursalId, setFormSucursalId] = useState('1');
  const [itemsForm, setItemsForm] = useState([]);
  const [buscarProducto, setBuscarProducto] = useState('');
  const [resultadosBusqueda, setResultadosBusqueda] = useState([]);
  const [buscandoProductos, setBuscandoProductos] = useState(false);
  const [guardando, setGuardando] = useState(false);
  const [plantillaId, setPlantillaId] = useState('');
  const [cargandoPlantilla, setCargandoPlantilla] = useState(false);
  const debounceRef = useRef(null);
  const buscarInputRef = useRef(null);

  const cargar = () => {
    setLoading(true);
    const filtros = {};
    if (filtroProveedor) filtros.proveedor_id = filtroProveedor;
    if (filtroEstado) filtros.estado = filtroEstado;
    listarPedidos(filtros)
      .then(setItems)
      .catch((err) => {
        setError(err.message);
        setItems([]);
      })
      .finally(() => setLoading(false));
  };

  useEffect(cargar, [filtroProveedor, filtroEstado]);
  useEffect(() => {
    listarProveedores().then(setProveedores).catch(() => setProveedores([]));
  }, []);
  useEffect(() => {
    listarSucursales().then(setSucursales).catch(() => setSucursales([]));
  }, []);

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
    setFormProveedorId('');
    setFormSucursalId(sucursales[0]?.id ? String(sucursales[0].id) : '1');
    setItemsForm([]);
    setPlantillaId('');
    setBuscarProducto('');
    setResultadosBusqueda([]);
    setModalCrear(true);
    setTimeout(() => buscarInputRef.current?.focus(), 100);
  };

  const aplicarPlantilla = () => {
    if (!plantillaId) return;
    setCargandoPlantilla(true);
    setError('');
    obtenerPorId(plantillaId)
      .then((p) => {
        setFormProveedorId(String(p.proveedor_id));
        setFormSucursalId(p.sucursal_id ? String(p.sucursal_id) : (sucursales[0]?.id ? String(sucursales[0].id) : '1'));
        const detalle = p.DetallePedidoCompra || [];
        setItemsForm(
          detalle.map((d) => ({
            producto_id: d.producto_id,
            cantidad_solicitada: Number(d.cantidad_solicitada) || 1,
            nombre: d.Producto?.nombre ?? `Producto ${d.producto_id}`,
          }))
        );
        setPlantillaId('');
      })
      .catch((err) => setError(err.message || 'Error al cargar plantilla'))
      .finally(() => setCargandoPlantilla(false));
  };

  const agregarProducto = (prod, cantidad = 1) => {
    const cant = parseFloat(cantidad) || 1;
    if (cant <= 0) return;
    if (itemsForm.some((i) => i.producto_id === prod.id)) return;
    setItemsForm((prev) => [
      ...prev,
      {
        producto_id: prod.id,
        cantidad_solicitada: cant,
        nombre: prod.nombre ?? `Producto ${prod.id}`,
      },
    ]);
    setBuscarProducto('');
    setResultadosBusqueda([]);
    buscarInputRef.current?.focus();
  };

  const quitarItem = (idx) => {
    setItemsForm((prev) => prev.filter((_, i) => i !== idx));
  };

  const actualizarCantidad = (idx, val) => {
    const n = parseFloat(val);
    if (Number.isNaN(n) || n < 0.01) return;
    setItemsForm((prev) =>
      prev.map((it, i) =>
        i === idx ? { ...it, cantidad_solicitada: n } : it
      )
    );
  };

  const enviarCrear = (e) => {
    e.preventDefault();
    if (!formProveedorId) {
      setError('Seleccione un proveedor.');
      return;
    }
    if (itemsForm.length === 0) {
      setError('Agregue al menos un producto.');
      return;
    }
    setGuardando(true);
    setError('');
    crear({
      proveedor_id: Number(formProveedorId),
      sucursal_id: Number(formSucursalId) || 1,
      items: itemsForm.map((i) => ({
        producto_id: i.producto_id,
        cantidad_solicitada: i.cantidad_solicitada,
      })),
    })
      .then(() => {
        setModalCrear(false);
        setItemsForm([]);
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
    { key: 'fecha', label: 'Fecha' },
    { key: 'Proveedor', label: 'Proveedor', render: (v) => v?.nombre ?? '-' },
    { key: 'Sucursal', label: 'Sucursal', render: (v) => v?.nombre ?? '-' },
    {
      key: 'estado',
      label: 'Estado',
      render: (v) => {
        const variant =
          v === 'recibido' || v === 'completado' ? 'success'
          : v === 'enviado' ? 'info'
          : v === 'cancelado' ? 'danger'
          : 'warning';
        return <StatusBadge variant={variant} dot>{v}</StatusBadge>;
      },
    },
    {
      key: 'acciones',
      label: 'Acciones',
      render: (_, row) => (
        <Link
          to={`/pedidos-compra/${row.id}`}
          className="text-sky-600 hover:text-sky-700 font-medium"
        >
          Ver
        </Link>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      <Card title="Pedidos de compra" icon={ClipboardList}>
        <div className="flex flex-wrap items-center gap-4 mb-6">
          <div className="flex gap-2 items-center">
            <label className="text-sm text-slate-700">Proveedor:</label>
            <select
              value={filtroProveedor}
              onChange={(e) => setFiltroProveedor(e.target.value)}
              className="px-3 py-2 border border-slate-300 rounded-lg text-sm"
            >
              <option value="">Todos</option>
              {proveedores.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.nombre}
                </option>
              ))}
            </select>
          </div>
          <div className="flex gap-2 items-center">
            <label className="text-sm text-slate-700">Estado:</label>
            <select
              value={filtroEstado}
              onChange={(e) => setFiltroEstado(e.target.value)}
              className="px-3 py-2 border border-slate-300 rounded-lg text-sm"
            >
              <option value="">Todos</option>
              <option value="borrador">Borrador</option>
              <option value="enviado">Enviado</option>
              <option value="parcial">Parcial</option>
              <option value="recibido">Recibido</option>
            </select>
          </div>
          <Button variant="primary" icon={Plus} onClick={abrirCrear}>
            Nuevo pedido
          </Button>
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
            <Table columns={columns} data={paginatedData} emptyMessage="No hay pedidos" />
            {items.length > 0 && (
              <Pagination
                totalItems={totalItems}
                currentPage={currentPage}
                pageSize={pageSize}
                onPageChange={setPage}
                onPageSizeChange={(v) => {
                  setPageSize(v);
                  setPage(1);
                }}
              />
            )}
          </>
        )}
      </Card>

      {modalCrear && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl shadow-xl max-w-2xl w-full max-h-[90vh] overflow-y-auto p-6">
            <h3 className="text-lg font-semibold text-slate-800 mb-4">Nuevo pedido de compra</h3>
            <form onSubmit={enviarCrear} className="space-y-4">
              <div className="p-3 bg-slate-50 rounded-lg border border-slate-200">
                <label className="block text-sm font-medium text-slate-700 mb-2">Usar pedido como plantilla</label>
                <div className="flex gap-2">
                  <select
                    value={plantillaId}
                    onChange={(e) => setPlantillaId(e.target.value)}
                    className="flex-1 px-3 py-2 border border-slate-300 rounded-lg text-sm"
                  >
                    <option value="">Seleccionar pedido anterior...</option>
                    {items
                      .filter((p) => p.estado === 'enviado' || p.estado === 'recibido')
                      .map((p) => (
                        <option key={p.id} value={p.id}>
                          #{p.id} - {p.Proveedor?.nombre ?? 'Proveedor'} ({p.fecha})
                        </option>
                      ))}
                  </select>
                  <Button
                    variant="secondary"
                    type="button"
                    onClick={aplicarPlantilla}
                    disabled={!plantillaId || cargandoPlantilla}
                  >
                    {cargandoPlantilla ? 'Cargando…' : 'Aplicar'}
                  </Button>
                </div>
                <p className="text-xs text-slate-500 mt-1">
                  Los productos y cantidades se copiarán; puede editarlos antes de crear.
                </p>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">Proveedor *</label>
                  <select
                    value={formProveedorId}
                    onChange={(e) => setFormProveedorId(e.target.value)}
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg"
                    required
                  >
                    <option value="">Seleccionar</option>
                    {proveedores.map((p) => (
                      <option key={p.id} value={p.id}>
                        {p.nombre}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">Sucursal *</label>
                  <select
                    value={formSucursalId}
                    onChange={(e) => setFormSucursalId(e.target.value)}
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg"
                  >
                    {sucursales.map((s) => (
                      <option key={s.id} value={s.id}>
                        {s.nombre}
                      </option>
                    ))}
                    {sucursales.length === 0 && <option value="1">Sucursal 1</option>}
                  </select>
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Productos</label>
                <div className="flex gap-2 mb-2">
                  <input
                    ref={buscarInputRef}
                    type="text"
                    value={buscarProducto}
                    onChange={(e) => setBuscarProducto(e.target.value)}
                    placeholder="Buscar producto (código o nombre)"
                    className="flex-1 px-3 py-2 border border-slate-300 rounded-lg text-sm"
                  />
                </div>
                {buscandoProductos && <p className="text-sm text-slate-500">Buscando...</p>}
                {resultadosBusqueda.length > 0 && (
                  <div className="border border-slate-200 rounded-lg max-h-40 overflow-y-auto">
                    {resultadosBusqueda.slice(0, 10).map((p) => (
                      <div
                        key={p.id}
                        className="flex items-center justify-between px-3 py-2 hover:bg-slate-50 border-b border-slate-100 last:border-0"
                      >
                        <span className="text-sm">
                          {p.codigo} - {p.nombre}
                        </span>
                        <div className="flex gap-2 items-center" onClick={(e) => e.stopPropagation()}>
                          <input
                            type="number"
                            placeholder="Cant."
                            min="0.01"
                            step="0.01"
                            defaultValue="1"
                            className="w-20 px-2 py-1 border border-slate-300 rounded text-sm pedido-cant"
                          />
                          <Button
                            variant="secondary"
                            type="button"
                            onClick={(ev) => {
                              const row = ev.target.closest('div').parentElement;
                              const cantInp = row.querySelector('.pedido-cant');
                              agregarProducto(p, cantInp?.value || 1);
                            }}
                          >
                            +
                          </Button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
                {itemsForm.length > 0 && (
                  <div className="mt-3 border border-slate-200 rounded-lg overflow-hidden">
                    <table className="w-full text-sm">
                      <thead className="bg-slate-50">
                        <tr>
                          <th className="text-left px-3 py-2">Producto</th>
                          <th className="text-right px-3 py-2">Cantidad</th>
                          <th className="w-10" />
                        </tr>
                      </thead>
                      <tbody>
                        {itemsForm.map((it, idx) => (
                          <tr key={idx} className="border-t border-slate-100">
                            <td className="px-3 py-2">{it.nombre}</td>
                            <td className="px-3 py-2 text-right">
                              <input
                                type="number"
                                min="0.01"
                                step="0.01"
                                value={it.cantidad_solicitada}
                                onChange={(e) => actualizarCantidad(idx, e.target.value)}
                                className="w-20 px-2 py-1 border border-slate-300 rounded text-sm text-right"
                              />
                            </td>
                            <td>
                              <button
                                type="button"
                                onClick={() => quitarItem(idx)}
                                className="text-red-600 hover:text-red-700"
                              >
                                ×
                              </button>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
              <div className="flex justify-end gap-2">
                <Button
                  variant="secondary"
                  type="button"
                  onClick={() => setModalCrear(false)}
                >
                  Cancelar
                </Button>
                <Button variant="primary" type="submit" disabled={guardando}>
                  {guardando ? 'Guardando…' : 'Crear pedido'}
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
