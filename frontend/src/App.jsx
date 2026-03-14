import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { routes } from './app/routes';
import { ProtectedRoute } from './auth/ProtectedRoute';
import { AppShell } from './components/layout/AppShell';
import { DashboardPage } from './pages/DashboardPage';
import { DeliveriesPage } from './pages/DeliveriesPage';
import { LoginPage } from './pages/LoginPage';
import { ProductsPage } from './pages/ProductsPage';
import { ReceiptsPage } from './pages/ReceiptsPage';
import { SignupPage } from './pages/SignupPage';
import { StockPage } from './pages/StockPage';
import { WarehousesPage } from './pages/WarehousesPage';

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path={routes.login} element={<LoginPage />} />
        <Route path={routes.signup} element={<SignupPage />} />
        <Route
          element={(
            <ProtectedRoute>
              <AppShell />
            </ProtectedRoute>
          )}
        >
          <Route path={routes.dashboard} element={<DashboardPage />} />
          <Route path={routes.products} element={<ProductsPage />} />
          <Route path={routes.warehouses} element={<WarehousesPage />} />
          <Route path={routes.stock} element={<StockPage />} />
          <Route path={routes.receipts} element={<ReceiptsPage />} />
          <Route path={routes.deliveries} element={<DeliveriesPage />} />
        </Route>
        <Route path="*" element={<Navigate to={routes.dashboard} replace />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;
