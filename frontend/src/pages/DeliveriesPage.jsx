import { motion } from 'framer-motion';
import { Boxes, Send, Truck } from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import { useAuth } from '../auth/useAuth';
import { StatusBadge } from '../components/inventory/StatusBadge';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../components/ui/Card';
import { formatDate } from '../lib/formatters';
import { inventoryApi } from '../lib/inventoryApi';

export function DeliveriesPage() {
  const { token } = useAuth();
  const [state, setState] = useState({ data: [], loading: true, mode: 'api', error: null });

  useEffect(() => {
    let cancelled = false;

    async function loadDeliveries() {
      setState((current) => ({ ...current, loading: true, error: null }));

      try {
        const result = await inventoryApi.getDeliveries(token);
        if (!cancelled) {
          setState({ data: result.data, loading: false, mode: result.mode, error: result.error ?? null });
        }
      } catch (error) {
        if (!cancelled) {
          setState({ data: [], loading: false, mode: 'api', error });
        }
      }
    }

    loadDeliveries();

    return () => {
      cancelled = true;
    };
  }, [token]);

  const metrics = useMemo(() => {
    const pending = state.data.filter((item) => !['done', 'canceled'].includes(item.status)).length;
    const completed = state.data.filter((item) => item.status === 'done').length;
    const items = state.data.reduce((sum, item) => sum + Number(item.item_count ?? 0), 0);

    return { pending, completed, items };
  }, [state.data]);

  return (
    <motion.div
      initial={{ opacity: 0, y: 18 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35, ease: 'easeOut' }}
      className="space-y-5"
    >
      <section className="rounded-2xl border bg-card p-5">
        <p className="eyebrow">Outgoing stock</p>
        <h1 className="font-display text-4xl">Delivery control</h1>
        <p className="mt-2 max-w-2xl text-sm text-muted-foreground">
          Keep outbound fulfillment on time while preserving a clear view of warehouse load and shipment readiness.
        </p>
      </section>

      <section className="grid gap-3 md:grid-cols-3">
        <Card className="rounded-2xl"><CardContent className="p-5"><div className="flex items-center justify-between text-muted-foreground"><span className="text-sm">Pending deliveries</span><Truck className="h-4 w-4" /></div><p className="mt-3 text-3xl font-semibold">{metrics.pending}</p></CardContent></Card>
        <Card className="rounded-2xl"><CardContent className="p-5"><div className="flex items-center justify-between text-muted-foreground"><span className="text-sm">Completed shipments</span><Send className="h-4 w-4" /></div><p className="mt-3 text-3xl font-semibold">{metrics.completed}</p></CardContent></Card>
        <Card className="rounded-2xl"><CardContent className="p-5"><div className="flex items-center justify-between text-muted-foreground"><span className="text-sm">Items allocated</span><Boxes className="h-4 w-4" /></div><p className="mt-3 text-3xl font-semibold">{metrics.items}</p></CardContent></Card>
      </section>

      <Card className="rounded-2xl">
        <CardHeader>
          <CardTitle className="text-2xl">Outbound operations</CardTitle>
          <CardDescription>
            {state.mode === 'mock' ? 'Mock delivery records are active until /deliveries is reachable.' : 'Live delivery records from the API.'}
          </CardDescription>
        </CardHeader>
        <CardContent>
          {state.loading ? (
            <div className="space-y-3">
              {Array.from({ length: 5 }).map((_, index) => (
                <div key={index} className="h-16 animate-pulse rounded-2xl bg-secondary" />
              ))}
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[720px] text-sm">
                <thead className="text-left text-muted-foreground">
                  <tr>
                    <th className="pb-3">Reference</th>
                    <th className="pb-3">Customer</th>
                    <th className="pb-3">Warehouse</th>
                    <th className="pb-3">Scheduled</th>
                    <th className="pb-3">Items</th>
                    <th className="pb-3">Status</th>
                  </tr>
                </thead>
                <tbody className="[&_tr:not(:last-child)]:border-b">
                  {state.data.map((delivery) => (
                    <tr key={delivery.delivery_id ?? delivery.reference}>
                      <td className="py-4 font-medium">{delivery.reference ?? `Delivery #${delivery.delivery_id}`}</td>
                      <td className="py-4">{delivery.customer_name ?? `Customer #${delivery.customer_id ?? '—'}`}</td>
                      <td className="py-4">{delivery.warehouse_name ?? `Warehouse #${delivery.warehouse_id ?? '—'}`}</td>
                      <td className="py-4">{formatDate(delivery.scheduled_at)}</td>
                      <td className="py-4">{delivery.item_count ?? '—'}</td>
                      <td className="py-4"><StatusBadge status={delivery.status} /></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          {state.error ? (
            <p className="mt-4 text-sm text-amber-700">Falling back to local delivery data: {state.error.message}</p>
          ) : null}
        </CardContent>
      </Card>
    </motion.div>
  );
}
