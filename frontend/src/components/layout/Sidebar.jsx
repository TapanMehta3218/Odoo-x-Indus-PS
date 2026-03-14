import { Building2, LayoutDashboard, Package, Receipt, ScanSearch, Truck } from 'lucide-react';
import { NavLink } from 'react-router-dom';
import { routes } from '../../app/routes';
import { cn } from '../../lib/utils';

const nav = [
  { label: 'Dashboard', icon: LayoutDashboard, to: routes.dashboard },
  { label: 'Products', icon: Package, to: routes.products, caption: 'Catalog and SKU control' },
  { label: 'Warehouses', icon: Building2, to: routes.warehouses, caption: 'Footprint and locations' },
  { label: 'Stock', icon: ScanSearch, to: routes.stock, caption: 'On-hand and free-to-use' },
  { label: 'Receipts', icon: Receipt, to: routes.receipts, caption: 'Incoming stock workflow' },
  { label: 'Deliveries', icon: Truck, to: routes.deliveries, caption: 'Outbound fulfillment' },
];

export function Sidebar() {
  return (
    <aside className="hidden w-[260px] shrink-0 rounded-3xl border bg-card px-4 py-5 shadow-sm lg:block">
      <div className="mb-5 flex items-center gap-3 border-b pb-4">
        <div className="grid h-10 w-10 place-items-center rounded-full bg-slate-900 text-white">C</div>
        <div>
          <p className="text-lg font-semibold">CoreInventory</p>
          <p className="text-xs text-muted-foreground">Operations Hub</p>
        </div>
      </div>

      <nav className="space-y-1">
        {nav.map((item) => (
          <div key={item.label} className="space-y-1">
            <NavLink
              to={item.to}
              className={({ isActive }) =>
                cn(
                  'flex items-start gap-3 rounded-xl px-3 py-3 text-sm font-medium text-muted-foreground transition-colors',
                  isActive ? 'bg-primary text-primary-foreground shadow-sm' : 'hover:bg-secondary hover:text-foreground',
                )
              }
            >
              <item.icon className="mt-0.5 h-4 w-4 shrink-0" />
              <span>
                <span className="block">{item.label}</span>
                {item.caption ? <span className="mt-1 block text-xs opacity-80">{item.caption}</span> : null}
              </span>
            </NavLink>
          </div>
        ))}
      </nav>
    </aside>
  );
}
