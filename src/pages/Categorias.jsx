import { useState, useEffect } from 'react';
import {
  listar,
  crear,
  actualizar,
  eliminar,
  desactivar,
} from '../api/categorias';
import Card from '../components/ui/Card';
import Button from '../components/ui/Button';
import Input from '../components/ui/Input';
import Table from '../components/ui/Table';
import Pagination from '../components/ui/Pagination';
import Spinner from '../components/ui/Spinner';
import ConfirmDialog from '../components/ui/ConfirmDialog';
import { usePagination } from '../hooks/usePagination';
import { FolderTree, Plus, Edit, Trash2 } from 'lucide-react';

export default function Categorias() {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [incluirInactivos, setIncluirInactivos] = useState(false);
  const [modalAbierto, setModalAbierto] = useState(false);
  const [editando, setEditando] = useState(null);
  const [formNombre, setFormNombre] = useState('');
  const [guardando, setGuardando] = useState(false);
  const [confirmDesactivar, setConfirmDesactivar] = useState(null);
  const [confirmEliminar, setConfirmEliminar] = useState(null);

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

  const abrirCrear = () => {
    setEditando(null);
    setFormNombre('');
    setModalAbierto(true);
  };

  const abrirEditar = (row) => {
    setEditando(row);
    setFormNombre(row.nombre ?? '');
    setModalAbierto(true);
  };

  const cerrarModal = () => {
    setModalAbierto(false);
    setEditando(null);
    setFormNombre('');
  };

  const enviarForm = (e) => {
    e.preventDefault();
    if (!formNombre.trim()) return;
    setGuardando(true);
    setError('');
    const prom = editando
      ? actualizar(editando.id, { nombre: formNombre.trim() })
      : crear({ nombre: formNombre.trim() });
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

  const ejecutarDesactivar = () => {
    if (!confirmDesactivar) return;
    desactivar(confirmDesactivar.id)
      .then(() => { setConfirmDesactivar(null); cargar(); })
      .catch((err) => setError(err.message));
  };

  const ejecutarEliminar = () => {
    if (!confirmEliminar) return;
    eliminar(confirmEliminar.id)
      .then(() => { setConfirmEliminar(null); cargar(); })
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
    {
      key: 'activo',
      label: 'Estado',
      render: (v) => (v ? 'Activa' : 'Inactiva'),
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
          {row.activo && (
            <Button variant="secondary" size="sm" icon={Trash2} onClick={() => setConfirmEliminar(row)}>
              Eliminar
            </Button>
          )}
        </div>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      <Card title="Categorías de productos" icon={FolderTree}>
        <div className="flex flex-wrap items-center gap-4 mb-6">
          <Button icon={Plus} onClick={abrirCrear}>Nueva categoría</Button>
          <label className="flex items-center gap-2 cursor-pointer">
            <input
              type="checkbox"
              checked={incluirInactivos}
              onChange={(e) => setIncluirInactivos(e.target.checked)}
              className="rounded border-slate-300 text-sky-600 focus:ring-sky-500"
            />
            <span className="text-sm text-slate-700">Incluir inactivas</span>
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
              emptyMessage="No hay categorías"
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
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50">
          <div className="bg-white rounded-xl shadow-lg p-6 w-full max-w-md">
            <h3 className="text-lg font-semibold text-slate-800 mb-4">
              {editando ? 'Editar categoría' : 'Nueva categoría'}
            </h3>
            <form onSubmit={enviarForm} className="space-y-4">
              <Input
                label="Nombre"
                value={formNombre}
                onChange={(e) => setFormNombre(e.target.value)}
                required
                autoFocus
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
        title="Desactivar categoría"
        message={confirmDesactivar ? `¿Desactivar la categoría "${confirmDesactivar.nombre}"?` : ''}
        confirmText="Sí, desactivar"
        cancelText="Cancelar"
        variant="danger"
      />
      <ConfirmDialog
        open={!!confirmEliminar}
        onClose={() => setConfirmEliminar(null)}
        onConfirm={ejecutarEliminar}
        title="Eliminar categoría"
        message={confirmEliminar ? `¿Eliminar la categoría "${confirmEliminar.nombre}"? Solo es posible si no tiene productos.` : ''}
        confirmText="Sí, eliminar"
        cancelText="Cancelar"
        variant="danger"
      />
    </div>
  );
}
