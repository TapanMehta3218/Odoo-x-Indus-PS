import { Bell, MessageSquare, Search } from 'lucide-react';
import { useLocation } from 'react-router-dom';
import { routes } from '../../app/routes';
import { useAuth } from '../../auth/useAuth';
import { Button } from '../ui/Button';
import { Input } from '../ui/Input';

const pageMeta = {
  [routes.dashboard]: {
    title: 'Operations overview',
    note: 'Connected KPI and workflow summary',
    searchPlaceholder: 'Search products, operations, warehouses',
  },
  [routes.products]: {
    title: 'Product registry',
    note: 'SKU, category, and reorder governance',
    searchPlaceholder: 'Search SKUs or product names',
  },
  [routes.warehouses]: {
    title: 'Warehouse network',
    note: 'Physical sites and active workload',
    searchPlaceholder: 'Search warehouses or location codes',
  },
  [routes.stock]: {
    title: 'Inventory position',
    note: 'On-hand and available balances',
    searchPlaceholder: 'Search stock by product or location',
  },
  [routes.receipts]: {
    title: 'Inbound operations',
    note: 'Receipt status and scheduled arrivals',
    searchPlaceholder: 'Search receipt references',
  },
  [routes.deliveries]: {
    title: 'Outbound operations',
    note: 'Delivery readiness and shipment load',
    searchPlaceholder: 'Search delivery references',
  },
};

export function Topbar() {
  const { logout, user } = useAuth();
  const location = useLocation();
  const meta = pageMeta[location.pathname] ?? pageMeta[routes.dashboard];

  return (
    <header className="flex flex-col gap-3 border-b pb-4 md:flex-row md:items-center md:justify-between">
      <div className="flex w-full max-w-xl items-center gap-4">
        <div className="hidden md:block">
          <p className="text-lg font-semibold leading-none">{meta.title}</p>
          <p className="mt-1 text-sm text-muted-foreground">{meta.note}</p>
        </div>
        <div className="relative w-full max-w-sm">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input className="pl-9" placeholder={meta.searchPlaceholder} />
        </div>
      </div>
      <div className="flex items-center gap-2">
        <div className="hidden rounded-xl bg-secondary px-3 py-2 text-right md:block">
          <p className="text-sm font-semibold leading-none">{user?.name ?? 'Guest'}</p>
          <p className="mt-1 text-xs capitalize text-muted-foreground">{user?.role ?? 'signed out'}</p>
        </div>
        <Button variant="outline" size="icon" aria-label="messages">
          <MessageSquare className="h-4 w-4" />
        </Button>
        <Button variant="outline" size="icon" aria-label="notifications">
          <Bell className="h-4 w-4" />
        </Button>
        <Button variant="outline" onClick={logout}>Logout</Button>
      </div>
    </header>
  );
}
