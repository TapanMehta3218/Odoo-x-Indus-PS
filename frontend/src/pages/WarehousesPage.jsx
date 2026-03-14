import { motion } from 'framer-motion';
import { Building2, MapPinned, ReceiptText, Truck } from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import { useAuth } from '../auth/useAuth';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../components/ui/Card';
import { formatCompactNumber } from '../lib/formatters';
import { inventoryApi } from '../lib/inventoryApi';

function WarehouseMetric({ label, value, icon: Icon }) {
  return (
    <div className="rounded-2xl bg-secondary p-4">
      <div className="flex items-center justify-between text-muted-foreground">
        <span className="text-sm">{label}</span>
        <Icon className="h-4 w-4" />
      </div>
      <p className="mt-3 text-2xl font-semibold text-foreground">{value}</p>
    </div>
  );
}

export function WarehousesPage() {
  const { token } = useAuth();
  const [state, setState] = useState({ data: [], loading: true, mode: 'api', error: null });

  useEffect(() => {
    let cancelled = false;

    async function loadWarehouses() {
      setState((current) => ({ ...current, loading: true, error: null }));

      try {
        const result = await inventoryApi.getWarehouses(token);
        if (!cancelled) {
          setState({ data: result.data, loading: false, mode: result.mode, error: result.error ?? null });
        }
      } catch (error) {
        if (!cancelled) {
          setState({ data: [], loading: false, mode: 'api', error });
        }
      }
    }

    loadWarehouses();

    return () => {
      cancelled = true;
    };
  }, [token]);

  const totals = useMemo(() => {
    const locationCount = state.data.reduce((sum, item) => sum + Number(item.location_count ?? 0), 0);
    const activeReceipts = state.data.reduce((sum, item) => sum + Number(item.active_receipts ?? 0), 0);
    const activeDeliveries = state.data.reduce((sum, item) => sum + Number(item.active_deliveries ?? 0), 0);

    return { locationCount, activeReceipts, activeDeliveries };
  }, [state.data]);

  return (
    <motion.div
      initial={{ opacity: 0, y: 18 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35, ease: 'easeOut' }}
      className="space-y-5"
    >
      <section className="rounded-2xl border bg-card p-5">
        <p className="eyebrow">Warehouse network</p>
        <h1 className="font-display text-4xl">Physical footprint</h1>
        <p className="mt-2 max-w-2xl text-sm text-muted-foreground">
          Monitor storage capacity, activity pressure, and distribution coverage across all warehouse nodes.
        </p>
      </section>

      <section className="grid gap-3 md:grid-cols-3">
        <WarehouseMetric label="Warehouses" value={formatCompactNumber(state.data.length)} icon={Building2} />
        <WarehouseMetric label="Total locations" value={formatCompactNumber(totals.locationCount)} icon={MapPinned} />
        <WarehouseMetric label="Active operations" value={formatCompactNumber(totals.activeReceipts + totals.activeDeliveries)} icon={Truck} />
      </section>

      <Card className="rounded-2xl">
        <CardHeader>
          <CardTitle className="text-2xl">Warehouse cards</CardTitle>
          <CardDescription>
            {state.mode === 'mock' ? 'Mock warehouse data is active until /warehouses is available.' : 'Live warehouse data from the API.'}
          </CardDescription>
        </CardHeader>
        <CardContent>
          {state.loading ? (
            <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-4">
              {Array.from({ length: 4 }).map((_, index) => (
                <div key={index} className="h-48 animate-pulse rounded-2xl bg-secondary" />
              ))}
            </div>
          ) : (
            <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-4">
              {state.data.map((warehouse) => (
                <article key={warehouse.warehouse_id} className="rounded-2xl border bg-background p-4">
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <p className="text-xs uppercase tracking-[0.18em] text-muted-foreground">{warehouse.short_code}</p>
                      <h3 className="mt-2 text-xl font-semibold">{warehouse.warehouse_name}</h3>
                    </div>
                    <div className="grid h-11 w-11 place-items-center rounded-2xl bg-primary/10 text-primary">
                      <Building2 className="h-5 w-5" />
                    </div>
                  </div>

                  <div className="mt-5 space-y-3">
                    <div className="flex items-center justify-between rounded-xl bg-secondary px-3 py-3 text-sm">
                      <span className="text-muted-foreground">Locations</span>
                      <span className="font-semibold">{warehouse.location_count ?? '—'}</span>
                    </div>
                    <div className="flex items-center justify-between rounded-xl bg-secondary px-3 py-3 text-sm">
                      <span className="text-muted-foreground">Pending receipts</span>
                      <span className="font-semibold">{warehouse.active_receipts ?? '—'}</span>
                    </div>
                    <div className="flex items-center justify-between rounded-xl bg-secondary px-3 py-3 text-sm">
                      <span className="text-muted-foreground">Pending deliveries</span>
                      <span className="font-semibold">{warehouse.active_deliveries ?? '—'}</span>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          )}

          {state.error ? (
            <p className="mt-4 flex items-center gap-2 text-sm text-amber-700">
              <ReceiptText className="h-4 w-4" />
              Falling back to local warehouse data: {state.error.message}
            </p>
          ) : null}
        </CardContent>
      </Card>
    </motion.div>
  );
}
