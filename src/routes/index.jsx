import { Routes, Route, Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import Login from '../pages/Login';
import Layout from '../components/layout/Layout';
import Dashboard from '../pages/Dashboard';
import Productos from '../pages/Productos';
import ProductoDetalle from '../pages/ProductoDetalle';
import Formulas from '../pages/Formulas';
import FormulaDetalle from '../pages/FormulaDetalle';
import Inventario from '../pages/Inventario';
import Proveedores from '../pages/Proveedores';
import Clientes from '../pages/Clientes';
import Cotizaciones from '../pages/Cotizaciones';
import CotizacionDetalle from '../pages/CotizacionDetalle';
import Ventas from '../pages/Ventas';
import VentaDetalle from '../pages/VentaDetalle';
import Caja from '../pages/Caja';
import Donaciones from '../pages/Donaciones';
import PedidosCompra from '../pages/PedidosCompra';
import PedidoCompraDetalle from '../pages/PedidoCompraDetalle';
import Transferencias from '../pages/Transferencias';
import TransferenciaDetalle from '../pages/TransferenciaDetalle';
import Categorias from '../pages/Categorias';
import UnidadesMedida from '../pages/UnidadesMedida';
import ListasPrecios from '../pages/ListasPrecios';
import Sucursales from '../pages/Sucursales';
import POS from '../pages/POS';
import RegistroColores from '../pages/RegistroColores';

function ProtectedRoute({ children }) {
  const { token, loading } = useAuth();
  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-sky-500" />
      </div>
    );
  }
  if (!token) return <Navigate to="/login" replace />;
  return children;
}

export default function AppRoutes() {
  return (
    <Routes>
      <Route path="/login" element={<Login />} />
      <Route
        path="/"
        element={
          <ProtectedRoute>
            <Layout />
          </ProtectedRoute>
        }
      >
        <Route index element={<Dashboard />} />
        <Route path="productos" element={<Productos />} />
        <Route path="productos/:id" element={<ProductoDetalle />} />
        <Route path="formulas" element={<Formulas />} />
        <Route path="formulas/:id" element={<FormulaDetalle />} />
        <Route path="inventario" element={<Inventario />} />
        <Route path="proveedores" element={<Proveedores />} />
        <Route path="clientes" element={<Clientes />} />
        <Route path="cotizaciones" element={<Cotizaciones />} />
        <Route path="cotizaciones/:id" element={<CotizacionDetalle />} />
        <Route path="ventas" element={<Ventas />} />
        <Route path="ventas/:id" element={<VentaDetalle />} />
        <Route path="pos" element={<POS />} />
        <Route path="registro-colores" element={<RegistroColores />} />
        <Route path="caja" element={<Caja />} />
        <Route path="donaciones" element={<Donaciones />} />
        <Route path="pedidos-compra" element={<PedidosCompra />} />
        <Route path="pedidos-compra/:id" element={<PedidoCompraDetalle />} />
        <Route path="transferencias" element={<Transferencias />} />
        <Route path="transferencias/:id" element={<TransferenciaDetalle />} />
        <Route path="categorias" element={<Categorias />} />
        <Route path="sucursales" element={<Sucursales />} />
        <Route path="unidades-medida" element={<UnidadesMedida />} />
        <Route path="listas-precios" element={<ListasPrecios />} />
      </Route>
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
