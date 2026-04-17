import { useState, useEffect } from 'react';
import { listar, actualizar } from '../api/sucursales';
import Card from '../components/ui/Card';
import Button from '../components/ui/Button';
import Input from '../components/ui/Input';
import Table from '../components/ui/Table';
import Spinner from '../components/ui/Spinner';
import { Store, Edit } from 'lucide-react';

export default function Sucursales() {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [incluirInactivos, setIncluirInactivos] = useState(true);
  const [modalAbierto, setModalAbierto] = useState(false);
  const [editando, setEditando] = useState(null);
  const [formNombre, setFormNombre] = useState('');
  const [formDireccion, setFormDireccion] = useState('');
  const [formActivo, setFormActivo] = useState(true);
  const [guardando, setGuardando] = useState(false);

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

  const abrirEditar = (row) => {
    setEditando(row);
    setFormNombre(row.nombre ?? '');
    setFormDireccion(row.direccion ?? '');
    setFormActivo(row.activo ?? true);
    setModalAbierto(true);
  };

  const cerrarModal = () => {
    setModalAbierto(false);
    setEditando(null);
    setFormNombre('');
    setFormDireccion('');
  };

  const enviarForm = (e) => {
    e.preventDefault();
    if (!editando || !formNombre.trim()) return;
    setGuardando(true);
    setError('');
    actualizar(editando.id, {
      nombre: formNombre.trim(),
      direccion: formDireccion.trim(),
      activo: formActivo,
    })
      .then(() => {
        cerrarModal();
        cargar();
      })
      .catch((err) => setError(err.message))
      .finally(() => setGuardando(false));
  };

  const columns = [
    { key: 'id', label: 'ID', render: (v) => v },
    { key: 'nombre', label: 'Nombre' },
    { key: 'direccion', label: 'Dirección', render: (v) => v || '—' },
    {
      key: 'activo',
      label: 'Estado',
      render: (v) => (
        <span className={`inline-flex px-2 py-1 rounded text-xs font-medium ${v ? 'bg-emerald-100 text-emerald-800' : 'bg-slate-100 text-slate-600'}`}>
          {v ? 'Activa' : 'Inactiva'}
        </span>
      ),
    },
    {
      key: 'acciones',
      label: 'Acciones',
      render: (_, row) => (
        <Button variant="secondary" size="sm" icon={Edit} onClick={() => abrirEditar(row)}>
          Editar
        </Button>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      <Card title="Sucursales" icon={Store}>
        <div className="flex flex-wrap items-center gap-4 mb-6">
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
          <Table columns={columns} data={items} emptyMessage="No hay sucursales" />
        )}
      </Card>

      {modalAbierto && editando && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50">
          <div className="bg-white rounded-xl shadow-lg p-6 w-full max-w-md">
            <h3 className="text-lg font-semibold text-slate-800 mb-4">
              Editar sucursal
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
                label="Dirección / Ubicación"
                value={formDireccion}
                onChange={(e) => setFormDireccion(e.target.value)}
                placeholder="Ej: Col. Centro, Tegucigalpa"
              />
              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={formActivo}
                  onChange={(e) => setFormActivo(e.target.checked)}
                  className="rounded border-slate-300 text-sky-600 focus:ring-sky-500"
                />
                <span className="text-sm text-slate-700">Activa</span>
              </label>
              <div className="flex gap-2 justify-end">
                <Button type="button" variant="secondary" onClick={cerrarModal}>
                  Cancelar
                </Button>
                <Button type="submit" disabled={guardando}>
                  {guardando ? 'Guardando…' : 'Guardar'}
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
