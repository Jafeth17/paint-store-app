import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import {
  obtenerPorId,
  actualizar as actualizarProducto,
  desactivar as desactivarProducto,
  crearPrecio,
  actualizarPrecio,
  eliminarPrecio,
} from '../api/productos';
import { listar as listarCategorias } from '../api/categorias';
import { listar as listarUnidades } from '../api/unidadesMedida';
import { listar as listarListasPrecios } from '../api/listasPrecios';
import Card from '../components/ui/Card';
import Button from '../components/ui/Button';
import Input from '../components/ui/Input';
import Spinner from '../components/ui/Spinner';
import ConfirmDialog from '../components/ui/ConfirmDialog';
import { formatoLempiras } from '../utils/formatoMoneda';

export default function ProductoDetalle() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [producto, setProducto] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [modalPrecio, setModalPrecio] = useState(null);
  const [precioEdit, setPrecioEdit] = useState('');
  const [guardandoPrecio, setGuardandoPrecio] = useState(false);
  const [modalEditarProducto, setModalEditarProducto] = useState(false);
  const [formNombre, setFormNombre] = useState('');
  const [formCodigo, setFormCodigo] = useState('');
  const [formCategoriaId, setFormCategoriaId] = useState('');
  const [formUnidadBaseId, setFormUnidadBaseId] = useState('');
  const [guardandoProducto, setGuardandoProducto] = useState(false);
  const [categorias, setCategorias] = useState([]);
  const [unidades, setUnidades] = useState([]);
  const [listasPrecios, setListasPrecios] = useState([]);
  const [modalAgregarPrecio, setModalAgregarPrecio] = useState(false);
  const [nuevoUnidadId, setNuevoUnidadId] = useState('');
  const [nuevoListaId, setNuevoListaId] = useState('');
  const [nuevoPrecio, setNuevoPrecio] = useState('');
  const [guardandoNuevoPrecio, setGuardandoNuevoPrecio] = useState(false);
  const [presentacionSeleccionada, setPresentacionSeleccionada] = useState(null);
  const [confirmDesactivar, setConfirmDesactivar] = useState(false);
  const [confirmEliminarPrecio, setConfirmEliminarPrecio] = useState(null);

  const cargar = () => {
    setLoading(true);
    obtenerPorId(id)
      .then(setProducto)
      .catch((err) => {
        setError(err.message);
        setProducto(null);
      })
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    cargar();
  }, [id]);

  useEffect(() => {
    listarCategorias({ incluirInactivos: true }).then(setCategorias).catch(() => setCategorias([]));
    listarUnidades({ incluirInactivos: true }).then(setUnidades).catch(() => setUnidades([]));
    listarListasPrecios().then(setListasPrecios).catch(() => setListasPrecios([]));
  }, []);

  useEffect(() => {
    if (producto) {
      const precios = producto.ProductoPrecios ?? [];
      const preciosGeneral = precios.filter((p) => !p.lista_precio_id || p.ListaPrecio?.id === 1);
      const def = preciosGeneral[0] ?? precios[0];
      setPresentacionSeleccionada(def ?? null);
    } else {
      setPresentacionSeleccionada(null);
    }
  }, [producto]);

  const abrirEditarProducto = () => {
    setFormNombre(producto?.nombre ?? '');
    setFormCodigo(producto?.codigo ?? '');
    setFormCategoriaId(producto?.categoria_id != null ? String(producto.categoria_id) : '');
    setFormUnidadBaseId(producto?.unidad_base_id != null ? String(producto.unidad_base_id) : '');
    setModalEditarProducto(true);
  };

  const cerrarEditarProducto = () => setModalEditarProducto(false);

  const guardarProducto = (e) => {
    e.preventDefault();
    if (!producto) return;
    setGuardandoProducto(true);
    setError('');
    const body = {
      nombre: formNombre.trim() || producto.nombre,
      codigo: formCodigo.trim() || null,
      categoria_id: formCategoriaId ? parseInt(formCategoriaId, 10) : null,
      unidad_base_id: formUnidadBaseId ? parseInt(formUnidadBaseId, 10) : null,
    };
    actualizarProducto(id, body)
      .then(() => {
        cerrarEditarProducto();
        cargar();
      })
      .catch((err) => setError(err.message))
      .finally(() => setGuardandoProducto(false));
  };

  const ejecutarDesactivar = () => {
    setError('');
    desactivarProducto(id)
      .then(() => { setConfirmDesactivar(false); cargar(); })
      .catch((err) => setError(err.message));
  };

  const abrirEditarPrecio = (p) => {
    setModalPrecio(p);
    setPrecioEdit(String(p.precio ?? ''));
  };

  const cerrarModalPrecio = () => {
    setModalPrecio(null);
    setPrecioEdit('');
  };

  const guardarPrecio = (e) => {
    e.preventDefault();
    if (!modalPrecio || precioEdit === '') return;
    const valor = parseFloat(precioEdit);
    if (Number.isNaN(valor) || valor < 0) return;
    setGuardandoPrecio(true);
    setError('');
    actualizarPrecio(modalPrecio.id, { precio: valor })
      .then(() => {
        cerrarModalPrecio();
        cargar();
      })
      .catch((err) => setError(err.message))
      .finally(() => setGuardandoPrecio(false));
  };

  const handleEliminarPrecio = (p) => {
    if (!window.confirm(`¿Eliminar el precio (${p.UnidadMedida?.nombre ?? ''} - ${formatoLempiras(p.precio)})?`)) return;
    setError('');
    eliminarPrecio(p.id)
      .then(cargar)
      .catch((err) => setError(err.message));
  };

  const ejecutarEliminarPrecio = () => {
    if (!confirmEliminarPrecio) return;
    setError('');
    eliminarPrecio(confirmEliminarPrecio.id)
      .then(() => {
        setConfirmEliminarPrecio(null);
        cargar();
      })
      .catch((err) => setError(err.message));
  };

  const abrirAgregarPrecio = () => {
    setNuevoUnidadId('');
    setNuevoListaId(listasPrecios[0]?.id ? String(listasPrecios[0].id) : '');
    setNuevoPrecio('');
    setModalAgregarPrecio(true);
  };

  const cerrarAgregarPrecio = () => {
    setModalAgregarPrecio(false);
    setNuevoUnidadId('');
    setNuevoListaId('');
    setNuevoPrecio('');
  };

  const guardarNuevoPrecio = (e) => {
    e.preventDefault();
    const unidadId = parseInt(nuevoUnidadId, 10);
    const precioVal = parseFloat(nuevoPrecio);
    if (Number.isNaN(unidadId) || unidadId < 1 || Number.isNaN(precioVal) || precioVal <= 0) {
      setError('Seleccione unidad y un precio válido.');
      return;
    }
    setGuardandoNuevoPrecio(true);
    setError('');
    const body = {
      unidad_medida_id: unidadId,
      precio: precioVal,
      ...(nuevoListaId && { lista_precio_id: parseInt(nuevoListaId, 10) }),
    };
    crearPrecio(id, body)
      .then(() => {
        cerrarAgregarPrecio();
        cargar();
      })
      .catch((err) => setError(err.message))
      .finally(() => setGuardandoNuevoPrecio(false));
  };

  if (loading) {
    return (
      <div className="flex justify-center py-12">
        <Spinner className="h-10 w-10" />
      </div>
    );
  }

  if (error || !producto) {
    return (
      <div className="space-y-4">
        <p className="text-red-600">{error || 'Producto no encontrado'}</p>
        <Button variant="secondary" onClick={() => navigate('/productos')}>
          Volver a productos
        </Button>
      </div>
    );
  }

  const precios = producto.ProductoPrecios ?? [];
  const preciosGeneral = precios.filter((p) => !p.lista_precio_id || p.ListaPrecio?.id === 1);
  const precioActual = presentacionSeleccionada ?? preciosGeneral[0] ?? precios[0];
  const inventarios = producto.Inventarios ?? [];
  const esCombo = producto.tipo === 'combo';
  const recetaComponentes = producto.Combo?.RecetaComponentes ?? [];

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-4 flex-wrap">
        <Button variant="secondary" onClick={() => navigate('/productos')}>
          ← Volver
        </Button>
        <span className="text-slate-500">Producto: {producto.codigo ?? producto.id}</span>
        <div className="ml-auto flex gap-2">
          <Button variant="secondary" size="sm" onClick={abrirEditarProducto}>
            Editar producto
          </Button>
          {producto.activo && (
            <Button variant="secondary" size="sm" onClick={() => setConfirmDesactivar(true)}>
              Desactivar
            </Button>
          )}
        </div>
      </div>
      {error && (
        <div className="text-sm text-red-600 bg-red-50 border border-red-200 rounded-lg px-3 py-2">
          {error}
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <Card className="overflow-hidden">
          <div className="aspect-square w-full max-w-md mx-auto bg-slate-200 flex items-center justify-center text-slate-400 rounded-lg">
            <svg className="w-24 h-24" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
            </svg>
          </div>
        </Card>

        <div className="space-y-6">
          <div>
            <h1 className="text-xl font-bold text-slate-800">{producto.nombre}</h1>
            <p className="text-sm text-slate-500 mt-1">Categoría: {producto.Categoria?.nombre ?? '-'} · Tipo: {producto.tipo}</p>
          </div>

          {precios.length > 0 && (
            <>
              <div>
                <p className="text-xs text-slate-500 uppercase tracking-wider mb-2">Presentación</p>
                <div className="flex flex-wrap gap-2">
                  {precios.map((p) => (
                    <button
                      key={p.id}
                      type="button"
                      onClick={() => setPresentacionSeleccionada(p)}
                      className={`px-4 py-2 rounded-lg font-medium transition-colors ${
                        precioActual?.id === p.id
                          ? 'bg-sky-600 text-white'
                          : 'bg-slate-200 text-slate-700 hover:bg-slate-300'
                      }`}
                    >
                      {p.UnidadMedida?.nombre ?? 'Unidad'}
                    </button>
                  ))}
                </div>
              </div>

              <Card>
                <h3 className="text-sm font-medium text-slate-600 mb-4">Precios</h3>
                <div className="space-y-3">
                  <div className="flex justify-between items-baseline">
                    <span className="text-slate-600">Precio venta</span>
                    <span className="text-xl font-bold text-sky-600">
                      {formatoLempiras(precioActual?.precio ?? 0)}
                    </span>
                  </div>
                  {precioActual?.ListaPrecio && (
                    <p className="text-xs text-slate-500">Lista: {precioActual.ListaPrecio.nombre}</p>
                  )}
                </div>
              </Card>
            </>
          )}

          <Card>
            <h3 className="text-sm font-medium text-slate-600 mb-2">Descripción</h3>
            <p className="text-slate-700">{producto.nombre}.</p>
            {producto.requiere_tinte && (
              <p className="text-sm text-amber-700 mt-2">Requiere tinte al momento de venta.</p>
            )}
            <p className="text-xs text-slate-400 mt-4">Código: {producto.codigo ?? '-'} · Unidad base: {producto.UnidadMedida?.nombre ?? '-'}</p>
          </Card>
        </div>
      </div>

      {esCombo && (
        <Card title="Componentes del combo">
          {recetaComponentes.length === 0 ? (
            <p className="text-slate-500">No hay componentes definidos para este combo</p>
          ) : (
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-slate-200">
                <thead>
                  <tr>
                    <th className="px-4 py-2 text-left text-xs font-medium text-slate-500 uppercase">
                      #
                    </th>
                    <th className="px-4 py-2 text-left text-xs font-medium text-slate-500 uppercase">
                      Producto
                    </th>
                    <th className="px-4 py-2 text-left text-xs font-medium text-slate-500 uppercase">
                      Código
                    </th>
                    <th className="px-4 py-2 text-right text-xs font-medium text-slate-500 uppercase">
                      Cantidad
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {recetaComponentes.map((rc, index) => (
                    <tr key={rc.id}>
                      <td className="px-4 py-2 text-sm text-slate-600">{index + 1}</td>
                      <td className="px-4 py-2 text-sm font-medium text-slate-800">
                        {rc.Producto?.nombre ?? '-'}
                      </td>
                      <td className="px-4 py-2 text-sm text-slate-600">
                        {rc.Producto?.codigo ?? '-'}
                      </td>
                      <td className="px-4 py-2 text-sm text-slate-700 text-right">
                        {Number(rc.cantidad).toFixed(2)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </Card>
      )}

      <Card title="Precios (administrar)">
        <div className="flex justify-end mb-4">
          <Button onClick={abrirAgregarPrecio}>Agregar precio</Button>
        </div>
        {precios.length === 0 ? (
          <p className="text-slate-500">No hay precios configurados</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-slate-200">
              <thead>
                <tr>
                  <th className="px-4 py-2 text-left text-xs font-medium text-slate-500 uppercase">
                    Unidad
                  </th>
                  <th className="px-4 py-2 text-left text-xs font-medium text-slate-500 uppercase">
                    Lista de precios
                  </th>
                  <th className="px-4 py-2 text-left text-xs font-medium text-slate-500 uppercase">
                    Precio
                  </th>
                  <th className="px-4 py-2 text-right text-xs font-medium text-slate-500 uppercase">
                    Acciones
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {precios.map((p) => (
                  <tr key={p.id}>
                    <td className="px-4 py-2 text-sm text-slate-700">
                      {p.UnidadMedida?.nombre ?? '-'}
                    </td>
                    <td className="px-4 py-2 text-sm text-slate-700">
                      {p.ListaPrecio?.nombre ?? 'General'}
                    </td>
                    <td className="px-4 py-2 text-sm font-medium text-slate-800">
                      {formatoLempiras(p.precio)}
                    </td>
                    <td className="px-4 py-2 text-sm text-right">
                      <div className="flex gap-2 justify-end">
                        <Button variant="secondary" size="sm" onClick={() => abrirEditarPrecio(p)}>
                          Editar
                        </Button>
                        <Button variant="secondary" size="sm" onClick={() => setConfirmEliminarPrecio(p)}>
                          Eliminar
                        </Button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Card>

      {modalEditarProducto && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50">
          <div className="bg-white rounded-xl shadow-lg p-6 w-full max-w-md max-h-[90vh] overflow-y-auto">
            <h3 className="text-lg font-semibold text-slate-800 mb-4">Editar producto</h3>
            <form onSubmit={guardarProducto} className="space-y-4">
              <Input
                label="Nombre"
                value={formNombre}
                onChange={(e) => setFormNombre(e.target.value)}
                required
              />
              <Input
                label="Código (opcional)"
                value={formCodigo}
                onChange={(e) => setFormCodigo(e.target.value)}
              />
              <label className="block">
                <span className="block text-sm font-medium text-slate-700 mb-1">Categoría</span>
                <select
                  value={formCategoriaId}
                  onChange={(e) => setFormCategoriaId(e.target.value)}
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-slate-800 focus:ring-sky-500 focus:border-sky-500"
                >
                  <option value="">Sin categoría</option>
                  {categorias.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.nombre}
                    </option>
                  ))}
                </select>
              </label>
              <label className="block">
                <span className="block text-sm font-medium text-slate-700 mb-1">Unidad base</span>
                <select
                  value={formUnidadBaseId}
                  onChange={(e) => setFormUnidadBaseId(e.target.value)}
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-slate-800 focus:ring-sky-500 focus:border-sky-500"
                >
                  <option value="">Sin unidad</option>
                  {unidades.map((u) => (
                    <option key={u.id} value={u.id}>
                      {u.nombre}
                    </option>
                  ))}
                </select>
              </label>
              <div className="flex gap-2 justify-end">
                <Button type="button" variant="secondary" onClick={cerrarEditarProducto}>
                  Cancelar
                </Button>
                <Button type="submit" disabled={guardandoProducto}>
                  {guardandoProducto ? 'Guardando…' : 'Guardar'}
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}

      {modalAgregarPrecio && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50">
          <div className="bg-white rounded-xl shadow-lg p-6 w-full max-w-md">
            <h3 className="text-lg font-semibold text-slate-800 mb-4">Agregar precio (nueva unidad)</h3>
            <form onSubmit={guardarNuevoPrecio} className="space-y-4">
              <label className="block">
                <span className="block text-sm font-medium text-slate-700 mb-1">Unidad</span>
                <select
                  value={nuevoUnidadId}
                  onChange={(e) => setNuevoUnidadId(e.target.value)}
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-slate-800 focus:ring-sky-500 focus:border-sky-500"
                  required
                >
                  <option value="">Seleccione...</option>
                  {unidades.map((u) => (
                    <option key={u.id} value={u.id}>
                      {u.nombre}
                    </option>
                  ))}
                </select>
              </label>
              <label className="block">
                <span className="block text-sm font-medium text-slate-700 mb-1">Lista de precios</span>
                <select
                  value={nuevoListaId}
                  onChange={(e) => setNuevoListaId(e.target.value)}
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-slate-800 focus:ring-sky-500 focus:border-sky-500"
                >
                  {listasPrecios.map((l) => (
                    <option key={l.id} value={l.id}>
                      {l.nombre}
                    </option>
                  ))}
                </select>
              </label>
              <Input
                label="Precio (L)"
                type="number"
                step="0.01"
                min="0"
                value={nuevoPrecio}
                onChange={(e) => setNuevoPrecio(e.target.value)}
                required
              />
              <div className="flex gap-2 justify-end">
                <Button type="button" variant="secondary" onClick={cerrarAgregarPrecio}>
                  Cancelar
                </Button>
                <Button type="submit" disabled={guardandoNuevoPrecio}>
                  {guardandoNuevoPrecio ? 'Guardando…' : 'Agregar'}
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}

      {modalPrecio && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50">
          <div className="bg-white rounded-xl shadow-lg p-6 w-full max-w-sm">
            <h3 className="text-lg font-semibold text-slate-800 mb-4">
              Editar precio ({modalPrecio.UnidadMedida?.nombre ?? ''} – {modalPrecio.ListaPrecio?.nombre ?? 'General'})
            </h3>
            <form onSubmit={guardarPrecio} className="space-y-4">
              <Input
                label="Precio (L)"
                type="number"
                step="0.01"
                min="0"
                value={precioEdit}
                onChange={(e) => setPrecioEdit(e.target.value)}
                required
                autoFocus
              />
              <div className="flex gap-2 justify-end">
                <Button type="button" variant="secondary" onClick={cerrarModalPrecio}>
                  Cancelar
                </Button>
                <Button type="submit" disabled={guardandoPrecio}>
                  {guardandoPrecio ? 'Guardando…' : 'Guardar'}
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}

      <Card title="Inventario">
        {inventarios.length === 0 ? (
          <p className="text-slate-500">No hay inventario registrado</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-slate-200">
              <thead>
                <tr>
                  <th className="px-4 py-2 text-left text-xs font-medium text-slate-500 uppercase">
                    Sucursal
                  </th>
                  <th className="px-4 py-2 text-left text-xs font-medium text-slate-500 uppercase">
                    Cantidad
                  </th>
                  <th className="px-4 py-2 text-left text-xs font-medium text-slate-500 uppercase">
                    Nivel bajo stock
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {inventarios.map((inv) => (
                  <tr key={inv.id}>
                    <td className="px-4 py-2 text-sm text-slate-700">
                      {inv.Sucursal?.nombre ?? '-'}
                    </td>
                    <td className="px-4 py-2 text-sm text-slate-700">
                      {Number(inv.cantidad).toFixed(2)}
                    </td>
                    <td className="px-4 py-2 text-sm text-slate-700">
                      {inv.nivel_bajo_stock ?? '-'}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Card>

      <ConfirmDialog
        open={confirmDesactivar}
        onClose={() => setConfirmDesactivar(false)}
        onConfirm={ejecutarDesactivar}
        title="Desactivar producto"
        message="¿Desactivar este producto? No se eliminará, solo dejará de mostrarse en listados activos."
        confirmText="Sí, desactivar"
        cancelText="Cancelar"
        variant="danger"
      />
      <ConfirmDialog
        open={!!confirmEliminarPrecio}
        onClose={() => setConfirmEliminarPrecio(null)}
        onConfirm={ejecutarEliminarPrecio}
        title="Eliminar precio"
        message={confirmEliminarPrecio ? `¿Eliminar el precio (${confirmEliminarPrecio.UnidadMedida?.nombre ?? ''} - ${formatoLempiras(confirmEliminarPrecio.precio)})?` : ''}
        confirmText="Sí, eliminar"
        cancelText="Cancelar"
        variant="danger"
      />
    </div>
  );
}
