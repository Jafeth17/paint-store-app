import { useState, useEffect } from 'react';
import { listar, crear, descargarCarta } from '../api/donaciones';
import { listar as listarSucursales } from '../api/sucursales';
import Card from '../components/ui/Card';
import Button from '../components/ui/Button';
import Input from '../components/ui/Input';
import Table from '../components/ui/Table';
import Spinner from '../components/ui/Spinner';
import Pagination from '../components/ui/Pagination';
import { usePagination } from '../hooks/usePagination';
import { formatoLempiras } from '../utils/formatoMoneda';
import { Gift, Plus, Download, Search } from 'lucide-react';

const SUCURSAL_DEFAULT = 1;

export default function Donaciones() {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [filtroSucursal, setFiltroSucursal] = useState('');
  const [filtroFecha, setFiltroFecha] = useState('');
  const [filtroSolicitante, setFiltroSolicitante] = useState('');
  const [sucursales, setSucursales] = useState([]);
  const [modalCrear, setModalCrear] = useState(false);
  const [guardando, setGuardando] = useState(false);
  const [formSucursalId, setFormSucursalId] = useState(SUCURSAL_DEFAULT);
  const [formMonto, setFormMonto] = useState('');
  const [formSolicitante, setFormSolicitante] = useState('');
  const [formObservacion, setFormObservacion] = useState('');
  const [formCarta, setFormCarta] = useState(null);
  const [descargando, setDescargando] = useState(null);

  const cargar = () => {
    setLoading(true);
    const filtros = {};
    if (filtroSucursal) filtros.sucursal_id = filtroSucursal;
    if (filtroFecha) filtros.fecha = filtroFecha;
    if (filtroSolicitante) filtros.solicitante = filtroSolicitante;
    listar(filtros)
      .then(setItems)
      .catch((err) => {
        setError(err.message);
        setItems([]);
      })
      .finally(() => setLoading(false));
  };

  useEffect(cargar, [filtroSucursal, filtroFecha, filtroSolicitante]);
  useEffect(() => {
    listarSucursales().then(setSucursales).catch(() => setSucursales([]));
  }, []);

  const abrirCrear = () => {
    setFormSucursalId(SUCURSAL_DEFAULT);
    setFormMonto('');
    setFormSolicitante('');
    setFormObservacion('');
    setFormCarta(null);
    setModalCrear(true);
  };

  const enviarCrear = (e) => {
    e.preventDefault();
    const monto = parseFloat(formMonto);
    const solicitante = formSolicitante.trim();
    if (!solicitante) {
      setError('Solicitante requerido');
      return;
    }
    if (Number.isNaN(monto) || monto <= 0) {
      setError('Monto inválido (debe ser mayor a 0)');
      return;
    }
    setGuardando(true);
    setError('');
    crear({
      sucursal_id: formSucursalId,
      monto,
      solicitante,
      observacion: formObservacion.trim() || undefined,
      carta: formCarta || undefined,
    })
      .then(() => {
        setModalCrear(false);
        cargar();
      })
      .catch((err) => setError(err.message))
      .finally(() => setGuardando(false));
  };

  const handleDescargarCarta = (id) => {
    setDescargando(id);
    descargarCarta(id)
      .then((blob) => {
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `donacion_${id}_carta.pdf`;
        a.click();
        URL.revokeObjectURL(url);
      })
      .catch((err) => setError(err.message))
      .finally(() => setDescargando(null));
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
    {
      key: 'Sucursal',
      label: 'Sucursal',
      render: (v) => v?.nombre ?? '-',
    },
    { key: 'solicitante', label: 'Solicitante' },
    { key: 'monto', label: 'Monto', render: (v) => formatoLempiras(v) },
    {
      key: 'carta',
      label: 'Carta',
      render: (_, row) =>
        row.archivo_ruta ? (
          <button
            type="button"
            className="inline-flex items-center gap-1.5 text-sky-600 hover:text-sky-700 font-medium text-sm"
            onClick={() => handleDescargarCarta(row.id)}
            disabled={descargando === row.id}
            title="Descargar carta"
          >
            <Download size={14} />
            {descargando === row.id ? '...' : 'Descargar'}
          </button>
        ) : (
          <span className="text-slate-400">—</span>
        ),
    },
  ];

  return (
    <div className="space-y-6">
      <Card title="Donaciones" icon={Gift}>
        <div className="flex flex-wrap items-center gap-4 mb-6">
          <div className="flex gap-2 items-center">
            <label className="text-sm text-slate-700">Sucursal:</label>
            <select
              value={filtroSucursal}
              onChange={(e) => setFiltroSucursal(e.target.value)}
              className="px-3 py-2 border border-slate-300 rounded-lg text-sm"
            >
              <option value="">Todas</option>
              {sucursales.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.nombre}
                </option>
              ))}
            </select>
          </div>
          <div className="flex gap-2 items-center">
            <label className="text-sm text-slate-700">Fecha:</label>
            <input
              type="date"
              value={filtroFecha}
              onChange={(e) => setFiltroFecha(e.target.value)}
              className="px-3 py-2 border border-slate-300 rounded-lg text-sm"
            />
          </div>
          <div className="flex gap-2 items-center">
            <label className="text-sm text-slate-700">Solicitante:</label>
            <Input
              icon={Search}
              value={filtroSolicitante}
              onChange={(e) => setFiltroSolicitante(e.target.value)}
              placeholder="Buscar"
            />
          </div>
          <Button variant="primary" icon={Plus} onClick={abrirCrear}>
            Registrar donación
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
            <Table
              columns={columns}
              data={paginatedData}
              emptyMessage="No hay donaciones registradas"
            />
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
          <div className="bg-white rounded-xl shadow-xl max-w-md w-full p-6 max-h-[90vh] overflow-y-auto">
            <h3 className="text-lg font-semibold text-slate-800 mb-4">Registrar donación</h3>
            <p className="text-sm text-slate-600 mb-4">
              La donación se registrará como salida en caja. Debe haber caja abierta.
            </p>
            <form onSubmit={enviarCrear} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Sucursal</label>
                <select
                  value={formSucursalId}
                  onChange={(e) => setFormSucursalId(parseInt(e.target.value, 10))}
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg"
                >
                  {sucursales.map((s) => (
                    <option key={s.id} value={s.id}>
                      {s.nombre}
                    </option>
                  ))}
                  {sucursales.length === 0 && (
                    <option value={1}>Sucursal 1</option>
                  )}
                </select>
              </div>
              <Input
                label="Solicitante (institución, movimiento o persona)"
                value={formSolicitante}
                onChange={(e) => setFormSolicitante(e.target.value)}
                required
                placeholder="Ej. Escuela Central"
              />
              <Input
                label="Monto (L.)"
                type="number"
                step="0.01"
                min="0.01"
                value={formMonto}
                onChange={(e) => setFormMonto(e.target.value)}
                required
                placeholder="0.00"
              />
              <Input
                label="Observación (opcional)"
                value={formObservacion}
                onChange={(e) => setFormObservacion(e.target.value)}
                placeholder="Notas adicionales"
              />
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">
                  Carta de solicitud (opcional)
                </label>
                <input
                  type="file"
                  accept=".pdf,.png,.jpg,.jpeg"
                  onChange={(e) => setFormCarta(e.target.files?.[0] || null)}
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm"
                />
              </div>
              <div className="flex justify-end gap-2">
                <Button variant="secondary" type="button" onClick={() => setModalCrear(false)}>
                  Cancelar
                </Button>
                <Button variant="primary" type="submit" disabled={guardando}>
                  {guardando ? 'Guardando…' : 'Registrar'}
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
