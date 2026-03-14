import { motion } from 'framer-motion';
import { AlertTriangle, Boxes, ShieldCheck } from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import { useAuth } from '../auth/useAuth';
import { Badge } from '../components/ui/Badge';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../components/ui/Card';
import { formatCompactNumber } from '../lib/formatters';
import { inventoryApi } from '../lib/inventoryApi';

function getHealth(freeToUse, reorderLevel) {
  const available = Number(freeToUse ?? 0);
  const threshold = Number(reorderLevel ?? 0);

  if (available <= threshold) {
    return { label: 'Low stock', variant: 'warning' };
  }

  if (available <= threshold * 1.5) {
    return { label: 'Watch list', variant: 'info' };
  }

  return { label: 'Healthy', variant: 'success' };
}

export function StockPage() {
  const { token } = useAuth();
  const [state, setState] = useState({ data: [], loading: true, mode: 'api', error: null });

  useEffect(() => {
    let cancelled = false;

    async function loadStock() {
      setState((current) => ({ ...current, loading: true, error: null }));

      try {
        const result = await inventoryApi.getStock(token);
        if (!cancelled) {
          setState({ data: result.data, loading: false, mode: result.mode, error: result.error ?? null });
        }
      } catch (error) {
        if (!cancelled) {
          setState({ data: [], loading: false, mode: 'api', error });
        }
      }
    }

    loadStock();

    return () => {
      cancelled = true;
    };
  }, [token]);

  const summary = useMemo(() => {
    const totalOnHand = state.data.reduce((sum, item) => sum + Number(item.on_hand ?? 0), 0);
    const totalFree = state.data.reduce((sum, item) => sum + Number(item.free_to_use ?? 0), 0);
    const lowStock = state.data.filter((item) => Number(item.free_to_use ?? 0) <= Number(item.reorder_level ?? 0)).length;

    return { totalOnHand, totalFree, lowStock };
  }, [state.data]);

  return (
    <motion.div
      initial={{ opacity: 0, y: 18 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35, ease: 'easeOut' }}
      className="space-y-5"
    >
      <section className="rounded-2xl border bg-card p-5">
        <p className="eyebrow">Stock</p>
        <h1 className="font-display text-4xl">Live inventory position</h1>
        <p className="mt-2 max-w-2xl text-sm text-muted-foreground">
          Review on-hand and free-to-use inventory by location so replenishment decisions stay ahead of demand.
        </p>
      </section>

      <section className="grid gap-3 md:grid-cols-3">
        <Card className="rounded-2xl">
          <CardContent className="p-5">
            <div className="flex items-center justify-between text-muted-foreground">
              <span className="text-sm">Total on hand</span>
              <Boxes className="h-4 w-4" />
            </div>
            <p className="mt-3 text-3xl font-semibold">{formatCompactNumber(summary.totalOnHand)}</p>
          </CardContent>
        </Card>
        <Card className="rounded-2xl">
          <CardContent className="p-5">
            <div className="flex items-center justify-between text-muted-foreground">
              <span className="text-sm">Free to use</span>
              <ShieldCheck className="h-4 w-4" />
            </div>
            <p className="mt-3 text-3xl font-semibold">{formatCompactNumber(summary.totalFree)}</p>
          </CardContent>
        </Card>
        <Card className="rounded-2xl">
          <CardContent className="p-5">
            <div className="flex items-center justify-between text-muted-foreground">
              <span className="text-sm">Low stock rows</span>
              <AlertTriangle className="h-4 w-4" />
            </div>
            <p className="mt-3 text-3xl font-semibold">{formatCompactNumber(summary.lowStock)}</p>
          </CardContent>
        </Card>
      </section>

      <Card className="rounded-2xl">
        <CardHeader>
          <CardTitle className="text-2xl">Inventory by location</CardTitle>
          <CardDescription>
            {state.mode === 'mock' ? 'Mock stock balances are active until /stock is reachable.' : 'Live stock data from the API.'}
          </CardDescription>
        </CardHeader>
        <CardContent>
          {state.loading ? (
            <div className="space-y-3">
              {Array.from({ length: 6 }).map((_, index) => (
                <div key={index} className="h-16 animate-pulse rounded-2xl bg-secondary" />
              ))}
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[760px] text-sm">
                <thead className="text-left text-muted-foreground">
                  <tr>
                    <th className="pb-3">Product</th>
                    <th className="pb-3">SKU</th>
                    <th className="pb-3">Warehouse</th>
                    <th className="pb-3">Location</th>
                    <th className="pb-3">On hand</th>
                    <th className="pb-3">Free to use</th>
                    <th className="pb-3">Health</th>
                  </tr>
                </thead>
                <tbody className="[&_tr:not(:last-child)]:border-b">
                  {state.data.map((row) => {
                    const health = getHealth(row.free_to_use, row.reorder_level);

                    return (
                      <tr key={`${row.product_id}-${row.location_id}`}>
                        <td className="py-4 font-medium">{row.product_name ?? `Product #${row.product_id}`}</td>
                        <td className="py-4">{row.sku ?? '—'}</td>
                        <td className="py-4">{row.warehouse_name ?? `Warehouse #${row.warehouse_id ?? '—'}`}</td>
                        <td className="py-4">{row.location_name ?? `Location #${row.location_id}`}</td>
                        <td className="py-4">{row.on_hand}</td>
                        <td className="py-4">{row.free_to_use}</td>
                        <td className="py-4"><Badge variant={health.variant}>{health.label}</Badge></td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}

          {state.error ? (
            <p className="mt-4 text-sm text-amber-700">Falling back to local stock balances: {state.error.message}</p>
          ) : null}
        </CardContent>
      </Card>
    </motion.div>
  );
}
