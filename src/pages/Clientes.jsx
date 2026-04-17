import { useState, useEffect } from 'react';
import {
  listar,
  crear,
  actualizar,
  desactivar,
} from '../api/clientes';
import Card from '../components/ui/Card';
import Button from '../components/ui/Button';
import Input from '../components/ui/Input';
import Table from '../components/ui/Table';
import Pagination from '../components/ui/Pagination';
import Spinner from '../components/ui/Spinner';
import ConfirmDialog from '../components/ui/ConfirmDialog';
import { usePagination } from '../hooks/usePagination';
import { Users, Plus, Edit } from 'lucide-react';

export default function Clientes() {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [incluirInactivos, setIncluirInactivos] = useState(false);
  const [modalAbierto, setModalAbierto] = useState(false);
  const [editando, setEditando] = useState(null);
  const [formNombre, setFormNombre] = useState('');
  const [formNit, setFormNit] = useState('');
  const [formTelefono, setFormTelefono] = useState('');
  const [formGrupoClienteId, setFormGrupoClienteId] = useState('');
  const [formEmpleadoId, setFormEmpleadoId] = useState('');
  const [formLimiteCredito, setFormLimiteCredito] = useState('');
  const [formDiasCredito, setFormDiasCredito] = useState('');
  const [gruposCliente, setGruposCliente] = useState([]);
  const [empleados, setEmpleados] = useState([]);
  const [guardando, setGuardando] = useState(false);
  const [confirmDesactivar, setConfirmDesactivar] = useState(null);

  const cargarGrupos = () => {
    import('../api/gruposCliente').then((api) =>
      api.listar().then(setGruposCliente).catch(() => setGruposCliente([]))
    );
  };
  const cargarEmpleados = () => {
    import('../api/empleados').then((api) =>
      api.listar().then(setEmpleados).catch(() => setEmpleados([]))
    );
  };

  const cargar = () => {
    setLoading(true);
    listar({ incluirInactivos })
      .then(setItems)
      .catch((err) => {
        setError(err.message);
        setItems([]);
      })
      .finally(() => setLoading(false));
  };

  useEffect(cargar, [incluirInactivos]);
  useEffect(cargarGrupos, []);
  useEffect(cargarEmpleados, []);

  const abrirCrear = () => {
    setEditando(null);
    setFormNombre('');
    setFormNit('');
    setFormTelefono('');
    setFormGrupoClienteId('');
    setFormEmpleadoId('');
    setFormLimiteCredito('');
    setFormDiasCredito('');
    setModalAbierto(true);
  };

  const abrirEditar = (row) => {
    setEditando(row);
    setFormNombre(row.nombre ?? '');
    setFormNit(row.nit ?? '');
    setFormTelefono(row.telefono ?? '');
    setFormGrupoClienteId(row.grupo_cliente_id ?? '');
    setFormEmpleadoId(row.empleado_id ?? '');
    setFormLimiteCredito(row.limite_credito != null ? String(row.limite_credito) : '');
    setFormDiasCredito(row.dias_credito != null ? String(row.dias_credito) : '');
    setModalAbierto(true);
  };

  const cerrarModal = () => {
    setModalAbierto(false);
    setEditando(null);
    setFormNombre('');
    setFormNit('');
    setFormTelefono('');
    setFormGrupoClienteId('');
    setFormEmpleadoId('');
    setFormLimiteCredito('');
    setFormDiasCredito('');
  };

  const enviarForm = (e) => {
    e.preventDefault();
    if (!formNombre.trim()) return;
    setGuardando(true);
    setError('');
    const body = {
      nombre: formNombre.trim(),
      nit: formNit.trim() || undefined,
      telefono: formTelefono.trim() || undefined,
      grupo_cliente_id: formGrupoClienteId ? Number(formGrupoClienteId) : undefined,
      empleado_id: formEmpleadoId ? Number(formEmpleadoId) : undefined,
      limite_credito: formLimiteCredito !== '' ? Number(formLimiteCredito) : undefined,
      dias_credito: formDiasCredito !== '' ? parseInt(formDiasCredito, 10) : undefined,
    };
    const prom = editando ? actualizar(editando.id, body) : crear(body);
    prom
      .then(() => {
        cerrarModal();
        cargar();
      })
      .catch((err) => {
        setError(err.message);
      })
      .finally(() => setGuardando(false));
  };

  const handleDesactivar = (row) => setConfirmDesactivar(row);
  const ejecutarDesactivar = () => {
    if (!confirmDesactivar) return;
    desactivar(confirmDesactivar.id)
      .then(() => {
        setConfirmDesactivar(null);
        cargar();
      })
      .catch((err) => setError(err.message));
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
    { key: 'nombre', label: 'Nombre' },
    { key: 'nit', label: 'RTN', render: (v) => v ?? '-' },
    { key: 'telefono', label: 'Teléfono', render: (v) => v ?? '-' },
    {
      key: 'GrupoCliente',
      label: 'Grupo',
      render: (v) => v?.nombre ?? '-',
    },
    {
      key: 'activo',
      label: 'Estado',
      render: (v) => (v ? 'Activo' : 'Inactivo'),
    },
    {
      key: 'acciones',
      label: 'Acciones',
      render: (_, row) => (
        <div className="flex gap-2">
          <Button variant="secondary" size="sm" icon={Edit} onClick={() => abrirEditar(row)}>
            Editar
          </Button>
          {row.activo && (
            <Button variant="secondary" size="sm" onClick={() => setConfirmDesactivar(row)}>
              Desactivar
            </Button>
          )}
        </div>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      <Card title="Clientes" icon={Users}>
        <div className="flex flex-wrap items-center gap-4 mb-6">
          <Button icon={Plus} onClick={abrirCrear}>Nuevo cliente</Button>
          <label className="flex items-center gap-2 cursor-pointer">
            <input
              type="checkbox"
              checked={incluirInactivos}
              onChange={(e) => setIncluirInactivos(e.target.checked)}
              className="rounded border-slate-300 text-sky-600 focus:ring-sky-500"
            />
            <span className="text-sm text-slate-700">Incluir inactivos</span>
          </label>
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
              emptyMessage="No hay clientes"
            />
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

      {modalAbierto && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 overflow-y-auto py-8">
          <div className="bg-white rounded-xl shadow-lg p-6 w-full max-w-md my-auto">
            <h3 className="text-lg font-semibold text-slate-800 mb-4">
              {editando ? 'Editar cliente' : 'Nuevo cliente'}
            </h3>
            <form onSubmit={enviarForm} className="space-y-4">
              <Input
                label="Nombre"
                value={formNombre}
                onChange={(e) => setFormNombre(e.target.value)}
                required
                autoFocus
              />
              <Input
                label="RTN (opcional)"
                value={formNit}
                onChange={(e) => setFormNit(e.target.value)}
              />
              <Input
                label="Teléfono (opcional)"
                value={formTelefono}
                onChange={(e) => setFormTelefono(e.target.value)}
              />
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Grupo cliente</label>
                <select
                  value={formGrupoClienteId}
                  onChange={(e) => setFormGrupoClienteId(e.target.value)}
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-sky-500 focus:border-sky-500 outline-none"
                >
                  <option value="">— Seleccionar —</option>
                  {gruposCliente.map((g) => (
                    <option key={g.id} value={g.id}>{g.nombre}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Cartera (empleado)</label>
                <select
                  value={formEmpleadoId}
                  onChange={(e) => setFormEmpleadoId(e.target.value)}
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-sky-500 focus:border-sky-500 outline-none"
                >
                  <option value="">— Seleccionar —</option>
                  {empleados.map((emp) => (
                    <option key={emp.id} value={emp.id}>{emp.nombre}</option>
                  ))}
                </select>
              </div>
              <Input
                label="Límite crédito (opcional)"
                type="number"
                step="0.01"
                min="0"
                value={formLimiteCredito}
                onChange={(e) => setFormLimiteCredito(e.target.value)}
              />
              <Input
                label="Días crédito (opcional)"
                type="number"
                min="0"
                value={formDiasCredito}
                onChange={(e) => setFormDiasCredito(e.target.value)}
              />
              <div className="flex gap-2 justify-end">
                <Button type="button" variant="secondary" onClick={cerrarModal}>
                  Cancelar
                </Button>
                <Button type="submit" disabled={guardando}>
                  {guardando ? 'Guardando…' : editando ? 'Guardar' : 'Crear'}
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}

      <ConfirmDialog
        open={!!confirmDesactivar}
        onClose={() => setConfirmDesactivar(null)}
        onConfirm={ejecutarDesactivar}
        title="Desactivar cliente"
        message={confirmDesactivar ? `¿Desactivar el cliente "${confirmDesactivar.nombre}"?` : ''}
        confirmText="Sí, desactivar"
        cancelText="Cancelar"
        variant="danger"
      />
    </div>
  );
}
