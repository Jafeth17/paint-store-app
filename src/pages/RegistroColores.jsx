import { useState, useEffect, useCallback } from 'react';
import { listar, crear, buscarPorPlaca, escalar } from '../api/registroColores';
import { listar as listarSucursales } from '../api/sucursales';
import { listar as listarUnidades } from '../api/unidadesMedida';
import { useAuth } from '../context/AuthContext';
import Card from '../components/ui/Card';
import Button from '../components/ui/Button';
import Input from '../components/ui/Input';
import Spinner from '../components/ui/Spinner';
import { Car, Search, Plus, Eye, Scale } from 'lucide-react';

const SUCURSAL_DEFAULT = 1;

export default function RegistroColores() {
  const { usuario } = useAuth();
  const esAdmin = usuario?.rol === 'administrador';

  const [registros, setRegistros] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [filtroBuscar, setFiltroBuscar] = useState('');
  const [filtroSucursal, setFiltroSucursal] = useState('');
  const [sucursales, setSucursales] = useState([]);
  const [unidades, setUnidades] = useState([]);

  const [modalCrear, setModalCrear] = useState(false);
  const [modalDetalle, setModalDetalle] = useState(null);
  const [modalEscalar, setModalEscalar] = useState(null);
  const [guardando, setGuardando] = useState(false);

  // Formulario crear
  const [formPlaca, setFormPlaca] = useState('');
  const [formCodigoColor, setFormCodigoColor] = useState('');
  const [formTaller, setFormTaller] = useState('');
  const [formSucursalId, setFormSucursalId] = useState(String(SUCURSAL_DEFAULT));
  const [formPresentacionId, setFormPresentacionId] = useState('');
  const [formObservacion, setFormObservacion] = useState('');
  const [formTintes, setFormTintes] = useState([{ nombre_tinte: '', cantidad_gramos: '' }]);

  // Escalado
  const [escalarUnidadId, setEscalarUnidadId] = useState('');
  const [resultadoEscalado, setResultadoEscalado] = useState(null);

  const cargar = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const filtros = {};
      if (filtroBuscar.trim()) filtros.placa = filtroBuscar.trim();
      if (esAdmin && filtroSucursal) filtros.sucursal_id = filtroSucursal;
      const data = await listar(filtros);
      setRegistros(data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, [filtroBuscar, filtroSucursal, esAdmin]);

  useEffect(() => {
    cargar();
  }, [cargar]);

  useEffect(() => {
    listarSucursales().then(setSucursales).catch(() => setSucursales([]));
    listarUnidades().then(setUnidades).catch(() => setUnidades([]));
  }, []);

  useEffect(() => {
    if (!esAdmin) {
      setFiltroSucursal('');
      setFormSucursalId(String(SUCURSAL_DEFAULT));
    }
  }, [esAdmin]);

  const resetForm = () => {
    setFormPlaca('');
    setFormCodigoColor('');
    setFormTaller('');
    setFormSucursalId(esAdmin && sucursales.length > 0 ? String(sucursales[0].id) : String(SUCURSAL_DEFAULT));
    setFormPresentacionId('');
    setFormObservacion('');
    setFormTintes([{ nombre_tinte: '', cantidad_gramos: '' }]);
  };

  const abrirCrear = () => {
    resetForm();
    setModalCrear(true);
  };

  const agregarTinte = () => {
    setFormTintes([...formTintes, { nombre_tinte: '', cantidad_gramos: '' }]);
  };

  const eliminarTinte = (idx) => {
    if (formTintes.length <= 1) return;
    setFormTintes(formTintes.filter((_, i) => i !== idx));
  };

  const actualizarTinte = (idx, campo, valor) => {
    setFormTintes(formTintes.map((t, i) => (i === idx ? { ...t, [campo]: valor } : t)));
  };

  const enviarCrear = async (e) => {
    e.preventDefault();
    if (!formPlaca.trim()) {
      setError('Placa requerida');
      return;
    }
    const tintesValidos = formTintes.filter(
      (t) => t.nombre_tinte.trim() && parseFloat(t.cantidad_gramos) > 0
    );
    if (tintesValidos.length === 0) {
      setError('Agregue al menos un tinte con nombre y cantidad válidos');
      return;
    }
    setGuardando(true);
    setError('');
    try {
      await crear({
        placa: formPlaca.trim(),
        codigo_color: formCodigoColor.trim() || undefined,
        nombre_taller: formTaller.trim() || undefined,
        sucursal_id: esAdmin ? parseInt(formSucursalId, 10) : SUCURSAL_DEFAULT,
        presentacion_id: formPresentacionId ? parseInt(formPresentacionId, 10) : undefined,
        observacion: formObservacion.trim() || undefined,
        tintes: tintesValidos.map((t) => ({
          nombre_tinte: t.nombre_tinte.trim(),
          cantidad_gramos: parseFloat(t.cantidad_gramos),
        })),
      });
      setModalCrear(false);
      cargar();
    } catch (err) {
      setError(err.message);
    } finally {
      setGuardando(false);
    }
  };

  const abrirEscalar = (registro) => {
    setModalEscalar(registro);
    setEscalarUnidadId('');
    setResultadoEscalado(null);
  };

  const enviarEscalar = async () => {
    if (!escalarUnidadId) {
      setError('Seleccione una presentación destino');
      return;
    }
    setGuardando(true);
    setError('');
    try {
      const res = await escalar(modalEscalar.id, parseInt(escalarUnidadId, 10));
      setResultadoEscalado(res);
    } catch (err) {
      setError(err.message);
    } finally {
      setGuardando(false);
    }
  };

  const buscarPlacaRapido = async () => {
    if (!filtroBuscar.trim()) return;
    setLoading(true);
    setError('');
    try {
      const data = await buscarPorPlaca(filtroBuscar.trim());
      setRegistros(data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      <Card title="Registro de Colores Automotriz" icon={Car}>
        <div className="flex flex-wrap items-end gap-3 mb-6">
          <div className="min-w-[200px] flex-1">
            <Input
              label="Buscar por placa"
              icon={Search}
              value={filtroBuscar}
              onChange={(e) => setFiltroBuscar(e.target.value)}
              placeholder="Ingrese placa..."
              onKeyDown={(e) => e.key === 'Enter' && buscarPlacaRapido()}
            />
          </div>
          <Button variant="secondary" onClick={buscarPlacaRapido}>
            Buscar
          </Button>
          {filtroBuscar && (
            <Button
              variant="secondary"
              onClick={() => {
                setFiltroBuscar('');
                setTimeout(cargar, 0);
              }}
            >
              Limpiar
            </Button>
          )}
          {esAdmin && (
            <div className="min-w-[180px]">
              <label className="block text-xs font-medium text-slate-600 mb-1">Sucursal</label>
              <select
                value={filtroSucursal}
                onChange={(e) => setFiltroSucursal(e.target.value)}
                className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm"
              >
                <option value="">Todas</option>
                {sucursales.map((s) => (
                  <option key={s.id} value={s.id}>{s.nombre}</option>
                ))}
              </select>
            </div>
          )}
          <Button variant="primary" icon={Plus} onClick={abrirCrear}>
            Nuevo registro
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
        ) : registros.length === 0 ? (
          <div className="flex flex-col items-center gap-2 py-12">
            <Car size={32} className="text-slate-300" />
            <p className="text-sm text-slate-500">No se encontraron registros.</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-slate-200 text-left">
                  <th className="py-2 px-3 font-medium text-slate-600">Placa</th>
                  <th className="py-2 px-3 font-medium text-slate-600">Código color</th>
                  <th className="py-2 px-3 font-medium text-slate-600">Taller</th>
                  <th className="py-2 px-3 font-medium text-slate-600">Presentación</th>
                  <th className="py-2 px-3 font-medium text-slate-600">Fecha</th>
                  <th className="py-2 px-3 font-medium text-slate-600">Tintes</th>
                  <th className="py-2 px-3 font-medium text-slate-600">Acciones</th>
                </tr>
              </thead>
              <tbody>
                {registros.map((r) => (
                  <tr key={r.id} className="border-b border-slate-100 hover:bg-slate-50">
                    <td className="py-2 px-3 font-mono font-semibold">{r.placa}</td>
                    <td className="py-2 px-3">{r.codigo_color || '—'}</td>
                    <td className="py-2 px-3">{r.nombre_taller || r.Cliente?.nombre || '—'}</td>
                    <td className="py-2 px-3">{r.Presentacion?.nombre || '—'}</td>
                    <td className="py-2 px-3">{r.fecha}</td>
                    <td className="py-2 px-3">{r.Tintes?.length || 0}</td>
                    <td className="py-2 px-3">
                      <div className="flex items-center gap-1">
                        <Button variant="ghost" size="sm" icon={Eye} onClick={() => setModalDetalle(r)} title="Ver detalle">
                          Ver
                        </Button>
                        <Button variant="ghost" size="sm" icon={Scale} onClick={() => abrirEscalar(r)} title="Escalar fórmula">
                          Escalar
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

      {/* Modal Crear */}
      {modalCrear && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl shadow-xl max-w-2xl w-full p-6 max-h-[90vh] overflow-y-auto">
            <h3 className="text-lg font-semibold text-slate-800 mb-4">Nuevo registro de color</h3>
            <form onSubmit={enviarCrear} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <Input
                  label="Placa *"
                  value={formPlaca}
                  onChange={(e) => setFormPlaca(e.target.value.toUpperCase())}
                  placeholder="ABC-1234"
                  required
                />
                <Input
                  label="Código de color"
                  value={formCodigoColor}
                  onChange={(e) => setFormCodigoColor(e.target.value)}
                  placeholder="Ej: R-245"
                />
                <Input
                  label="Taller / cliente"
                  value={formTaller}
                  onChange={(e) => setFormTaller(e.target.value)}
                  placeholder="Nombre del taller"
                />
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">Presentación base</label>
                  <select
                    value={formPresentacionId}
                    onChange={(e) => setFormPresentacionId(e.target.value)}
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm"
                  >
                    <option value="">Galón (default)</option>
                    {unidades.map((u) => (
                      <option key={u.id} value={u.id}>{u.nombre}</option>
                    ))}
                  </select>
                </div>
                {esAdmin && (
                  <div>
                    <label className="block text-sm font-medium text-slate-700 mb-1">Sucursal</label>
                    <select
                      value={formSucursalId}
                      onChange={(e) => setFormSucursalId(e.target.value)}
                      className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm"
                    >
                      {sucursales.map((s) => (
                        <option key={s.id} value={s.id}>{s.nombre}</option>
                      ))}
                    </select>
                  </div>
                )}
              </div>
              <Input
                label="Observación"
                value={formObservacion}
                onChange={(e) => setFormObservacion(e.target.value)}
                placeholder="Notas opcionales"
              />

              <div>
                <div className="flex items-center justify-between mb-2">
                  <h4 className="text-sm font-semibold text-slate-700">Tintes (composición)</h4>
                  <Button type="button" variant="secondary" onClick={agregarTinte}>
                    + Agregar tinte
                  </Button>
                </div>
                <div className="space-y-2">
                  {formTintes.map((t, idx) => (
                    <div key={idx} className="flex items-end gap-2">
                      <div className="flex-1">
                        <Input
                          label={idx === 0 ? 'Nombre tinte' : undefined}
                          value={t.nombre_tinte}
                          onChange={(e) => actualizarTinte(idx, 'nombre_tinte', e.target.value)}
                          placeholder="Ej: Blanco, Azul perla..."
                        />
                      </div>
                      <div className="w-32">
                        <Input
                          label={idx === 0 ? 'Gramos' : undefined}
                          type="number"
                          step="0.0001"
                          min="0.0001"
                          value={t.cantidad_gramos}
                          onChange={(e) => actualizarTinte(idx, 'cantidad_gramos', e.target.value)}
                          placeholder="0.0"
                        />
                      </div>
                      {formTintes.length > 1 && (
                        <button
                          type="button"
                          onClick={() => eliminarTinte(idx)}
                          className="text-red-500 hover:text-red-700 pb-2 text-lg leading-none"
                          title="Eliminar tinte"
                        >
                          &times;
                        </button>
                      )}
                    </div>
                  ))}
                </div>
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <Button variant="secondary" type="button" onClick={() => setModalCrear(false)}>
                  Cancelar
                </Button>
                <Button variant="primary" type="submit" disabled={guardando}>
                  {guardando ? 'Guardando...' : 'Guardar'}
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Modal Detalle */}
      {modalDetalle && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl shadow-xl max-w-lg w-full p-6 max-h-[90vh] overflow-y-auto">
            <h3 className="text-lg font-semibold text-slate-800 mb-4">
              Detalle — {modalDetalle.placa}
            </h3>
            <div className="space-y-2 text-sm">
              <p><span className="font-medium text-slate-600">Código color:</span> {modalDetalle.codigo_color || '—'}</p>
              <p><span className="font-medium text-slate-600">Taller:</span> {modalDetalle.nombre_taller || modalDetalle.Cliente?.nombre || '—'}</p>
              <p><span className="font-medium text-slate-600">Presentación:</span> {modalDetalle.Presentacion?.nombre || 'Galón (default)'}</p>
              <p><span className="font-medium text-slate-600">Sucursal:</span> {modalDetalle.Sucursal?.nombre || '—'}</p>
              <p><span className="font-medium text-slate-600">Fecha:</span> {modalDetalle.fecha}</p>
              {modalDetalle.observacion && (
                <p><span className="font-medium text-slate-600">Observación:</span> {modalDetalle.observacion}</p>
              )}
            </div>
            <h4 className="text-sm font-semibold text-slate-700 mt-4 mb-2">Composición</h4>
            {modalDetalle.Tintes?.length > 0 ? (
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-slate-200">
                    <th className="text-left py-1 px-2 font-medium text-slate-600">Tinte</th>
                    <th className="text-right py-1 px-2 font-medium text-slate-600">Gramos</th>
                  </tr>
                </thead>
                <tbody>
                  {modalDetalle.Tintes.map((t) => (
                    <tr key={t.id} className="border-b border-slate-100">
                      <td className="py-1 px-2">{t.nombre_tinte}</td>
                      <td className="py-1 px-2 text-right font-mono">{parseFloat(t.cantidad_gramos).toFixed(4)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            ) : (
              <p className="text-slate-500 text-sm">Sin tintes registrados.</p>
            )}
            <div className="flex justify-end gap-2 mt-4">
              <Button variant="secondary" onClick={() => abrirEscalar(modalDetalle)}>
                Escalar fórmula
              </Button>
              <Button variant="secondary" onClick={() => setModalDetalle(null)}>
                Cerrar
              </Button>
            </div>
          </div>
        </div>
      )}

      {/* Modal Escalar */}
      {modalEscalar && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl shadow-xl max-w-lg w-full p-6 max-h-[90vh] overflow-y-auto">
            <h3 className="text-lg font-semibold text-slate-800 mb-2">
              Escalar fórmula — {modalEscalar.placa}
            </h3>
            <p className="text-xs text-slate-500 mb-4">
              Presentación original: {modalEscalar.Presentacion?.nombre || 'Galón (default)'}
            </p>
            <div className="mb-4">
              <label className="block text-sm font-medium text-slate-700 mb-1">Presentación destino</label>
              <select
                value={escalarUnidadId}
                onChange={(e) => {
                  setEscalarUnidadId(e.target.value);
                  setResultadoEscalado(null);
                }}
                className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm"
              >
                <option value="">Seleccione...</option>
                {unidades.map((u) => (
                  <option key={u.id} value={u.id}>{u.nombre} (factor: {u.factor_galon})</option>
                ))}
              </select>
            </div>
            <div className="flex gap-2 mb-4">
              <Button variant="primary" onClick={enviarEscalar} disabled={guardando || !escalarUnidadId}>
                {guardando ? 'Calculando...' : 'Calcular'}
              </Button>
            </div>
            {resultadoEscalado && (
              <div className="bg-slate-50 rounded-lg p-4 border border-slate-200">
                <p className="text-sm text-slate-600 mb-2">
                  <span className="font-medium">{resultadoEscalado.presentacion_original}</span>
                  {' → '}
                  <span className="font-medium">{resultadoEscalado.presentacion_destino}</span>
                  {' (factor: ×'}
                  {resultadoEscalado.escala.toFixed(4)}
                  {')'}
                </p>
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b border-slate-200">
                      <th className="text-left py-1 px-2 font-medium text-slate-600">Tinte</th>
                      <th className="text-right py-1 px-2 font-medium text-slate-600">Original (g)</th>
                      <th className="text-right py-1 px-2 font-medium text-teal-700">Escalado (g)</th>
                    </tr>
                  </thead>
                  <tbody>
                    {resultadoEscalado.tintes.map((t, i) => (
                      <tr key={i} className="border-b border-slate-100">
                        <td className="py-1 px-2">{t.nombre_tinte}</td>
                        <td className="py-1 px-2 text-right font-mono">{t.cantidad_original.toFixed(4)}</td>
                        <td className="py-1 px-2 text-right font-mono font-semibold text-teal-700">
                          {t.cantidad_escalada.toFixed(4)}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
            <div className="flex justify-end mt-4">
              <Button variant="secondary" onClick={() => { setModalEscalar(null); setResultadoEscalado(null); }}>
                Cerrar
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
