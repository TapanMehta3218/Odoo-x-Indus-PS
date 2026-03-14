import { useEffect, useMemo, useRef, useState } from 'react';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { ArrowRight, Boxes, MoveRight, ShieldAlert } from 'lucide-react';
import { useAuth } from '../auth/useAuth';
import { StatusBadge } from '../components/inventory/StatusBadge';
import { Card, CardContent, CardHeader, CardTitle } from '../components/ui/Card';
import { formatDate } from '../lib/formatters';
import { inventoryApi } from '../lib/inventoryApi';

gsap.registerPlugin(ScrollTrigger);

export function DashboardPage() {
  const { token } = useAuth();
  const rootRef = useRef(null);
  const marqueeRef = useRef(null);
  const [state, setState] = useState({
    kpis: null,
    stock: [],
    receipts: [],
    deliveries: [],
    loading: true,
    mode: 'api',
    error: null,
  });

  useEffect(() => {
    let cancelled = false;

    async function loadOverview() {
      setState((current) => ({ ...current, loading: true, error: null }));

      try {
        const [kpiResult, stockResult, receiptResult, deliveryResult] = await Promise.all([
          inventoryApi.getDashboardKpis(token),
          inventoryApi.getStock(token),
          inventoryApi.getReceipts(token),
          inventoryApi.getDeliveries(token),
        ]);

        if (!cancelled) {
          setState({
            kpis: kpiResult.data,
            stock: stockResult.data,
            receipts: receiptResult.data,
            deliveries: deliveryResult.data,
            loading: false,
            mode: [kpiResult.mode, stockResult.mode, receiptResult.mode, deliveryResult.mode].includes('mock') ? 'mock' : 'api',
            error: kpiResult.error ?? stockResult.error ?? receiptResult.error ?? deliveryResult.error ?? null,
          });
        }
      } catch (error) {
        if (!cancelled) {
          setState((current) => ({ ...current, loading: false, error }));
        }
      }
    }

    loadOverview();

    return () => {
      cancelled = true;
    };
  }, [token]);

  const lowStockRows = useMemo(
    () => state.stock.filter((row) => Number(row.free_to_use ?? 0) <= Number(row.reorder_level ?? 0)).slice(0, 4),
    [state.stock],
  );

  const kpis = useMemo(() => {
    if (!state.kpis) {
      return [];
    }

    return [
      {
        title: 'Total Products',
        value: state.kpis.total_products,
        note: 'Items currently tracked in the catalog',
      },
      {
        title: 'Low Stock Items',
        value: state.kpis.low_stock_items,
        note: 'SKU-location pairs at or below reorder level',
      },
      {
        title: 'Pending Receipts',
        value: state.kpis.pending_receipts,
        note: 'Inbound operations not yet posted to stock',
      },
      {
        title: 'Pending Deliveries',
        value: state.kpis.pending_deliveries,
        note: 'Outbound tasks still in motion',
      },
    ];
  }, [state.kpis]);

  useEffect(() => {
    const ctx = gsap.context(() => {
      gsap.from('.kpi-card', {
        opacity: 0,
        y: 24,
        duration: 0.55,
        stagger: 0.08,
        ease: 'power2.out',
        scrollTrigger: {
          trigger: '.kpi-grid',
          start: 'top 85%',
        },
      });

      gsap.to(marqueeRef.current, {
        xPercent: -20,
        ease: 'none',
        scrollTrigger: {
          trigger: marqueeRef.current,
          start: 'top bottom',
          end: 'bottom top',
          scrub: true,
        },
      });
    }, rootRef);

    return () => ctx.revert();
  }, []);

  return (
    <div ref={rootRef} className="space-y-5">
      <section className="rounded-2xl border bg-card p-5">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <p className="eyebrow">Overview</p>
            <h1 className="font-display text-4xl">Inventory Dashboard</h1>
            <p className="mt-2 max-w-2xl text-sm text-muted-foreground">
              A single control surface for stock health, inbound receipts, and outbound execution against the API contract.
            </p>
          </div>
          <div className="grid gap-3 rounded-2xl bg-secondary p-4 text-sm text-muted-foreground md:grid-cols-3">
            <div>
              <p className="font-medium text-foreground">Status workflow</p>
              <p className="mt-1">draft <MoveRight className="mx-1 inline h-3 w-3" /> waiting <MoveRight className="mx-1 inline h-3 w-3" /> ready <MoveRight className="mx-1 inline h-3 w-3" /> done</p>
            </div>
            <div>
              <p className="font-medium text-foreground">Posting rule</p>
              <p className="mt-1">Inventory only changes when an operation reaches done.</p>
            </div>
            <div>
              <p className="font-medium text-foreground">Data source</p>
              <p className="mt-1">{state.mode === 'mock' ? 'Mock fallback is active for unavailable endpoints.' : 'All overview widgets are live from the API.'}</p>
            </div>
          </div>
        </div>
      </section>

      <section className="kpi-grid grid gap-3 md:grid-cols-2 xl:grid-cols-4">
        {state.loading
          ? Array.from({ length: 4 }).map((_, index) => (
              <Card key={index} className="kpi-card rounded-2xl">
                <CardContent className="p-5">
                  <div className="h-24 animate-pulse rounded-2xl bg-secondary" />
                </CardContent>
              </Card>
            ))
          : kpis.map((item) => (
              <Card key={item.title} className="kpi-card rounded-2xl">
                <CardContent>
                  <p className="text-sm text-muted-foreground">{item.title}</p>
                  <p className="mt-1 text-3xl font-semibold">{item.value}</p>
                  <p className="mt-2 text-xs text-muted-foreground">{item.note}</p>
                </CardContent>
              </Card>
            ))}
      </section>

      <section className="overflow-hidden rounded-2xl border bg-card py-3">
        <p ref={marqueeRef} className="whitespace-nowrap px-4 font-display text-4xl text-primary/20 md:text-6xl">
          STOCK VISIBILITY • RECEIPT CONTROL • DELIVERY FLOW • STOCK VISIBILITY • RECEIPT CONTROL • DELIVERY FLOW •
        </p>
      </section>

      <section className="grid gap-3 xl:grid-cols-[2fr_1fr]">
        <Card className="rounded-2xl">
          <CardHeader>
            <CardTitle className="text-2xl">Low stock attention list</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {state.loading
                ? Array.from({ length: 4 }).map((_, index) => <div key={index} className="h-16 animate-pulse rounded-2xl bg-secondary" />)
                : lowStockRows.map((row) => (
                    <div key={`${row.product_id}-${row.location_id}`} className="flex items-center justify-between rounded-2xl bg-secondary px-4 py-4">
                      <div>
                        <p className="font-semibold">{row.product_name ?? `Product #${row.product_id}`}</p>
                        <p className="text-sm text-muted-foreground">
                          {row.warehouse_name ?? 'Warehouse'} • {row.location_name ?? `Location #${row.location_id}`}
                        </p>
                      </div>
                      <div className="text-right">
                        <p className="text-sm text-muted-foreground">Free to use</p>
                        <p className="text-xl font-semibold">{row.free_to_use}</p>
                      </div>
                    </div>
                  ))}
            </div>
          </CardContent>
        </Card>

        <Card className="rounded-2xl">
          <CardHeader>
            <CardTitle className="text-2xl">Workflow guardrails</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            <div className="rounded-2xl bg-secondary p-4">
              <div className="flex items-center gap-3">
                <div className="grid h-12 w-12 place-items-center rounded-2xl bg-primary/10 text-primary">
                  <ShieldAlert className="h-5 w-5" />
                </div>
                <div>
                  <p className="font-semibold">Status colors stay consistent</p>
                  <p className="text-sm text-muted-foreground">draft gray, waiting yellow, ready blue, done green, canceled red</p>
                </div>
              </div>
            </div>
            <div className="rounded-2xl bg-secondary p-4">
              <div className="flex items-center gap-3">
                <div className="grid h-12 w-12 place-items-center rounded-2xl bg-primary/10 text-primary">
                  <Boxes className="h-5 w-5" />
                </div>
                <div>
                  <p className="font-semibold">Pagination is expected on list endpoints</p>
                  <p className="text-sm text-muted-foreground">The products screen is already wired to page and limit parameters.</p>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      </section>

      <section className="grid gap-3 xl:grid-cols-2">
        <Card className="rounded-2xl">
          <CardHeader>
            <CardTitle className="text-2xl">Recent receipts</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            {state.receipts.slice(0, 4).map((receipt) => (
              <div key={receipt.reference ?? receipt.receipt_id} className="flex items-center justify-between rounded-2xl bg-secondary px-4 py-4">
                <div>
                  <p className="font-semibold">{receipt.reference ?? `Receipt #${receipt.receipt_id}`}</p>
                  <p className="text-sm text-muted-foreground">{receipt.supplier_name ?? 'Supplier'} • {formatDate(receipt.scheduled_at)}</p>
                </div>
                <StatusBadge status={receipt.status} />
              </div>
            ))}
          </CardContent>
        </Card>

        <Card className="rounded-2xl">
          <CardHeader className="flex-row items-center justify-between">
            <CardTitle className="text-2xl">Recent deliveries</CardTitle>
            <div className="rounded-full bg-secondary px-3 py-1 text-xs text-muted-foreground">
              {state.mode === 'mock' ? 'Fallback mode' : 'Live mode'}
            </div>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {state.deliveries.slice(0, 4).map((delivery) => (
                <div key={delivery.reference ?? delivery.delivery_id} className="flex items-center justify-between rounded-2xl bg-secondary px-4 py-4">
                  <div>
                    <p className="font-semibold">{delivery.reference ?? `Delivery #${delivery.delivery_id}`}</p>
                    <p className="text-sm text-muted-foreground">{delivery.customer_name ?? 'Customer'} • {formatDate(delivery.scheduled_at)}</p>
                  </div>
                  <div className="flex items-center gap-3">
                    <StatusBadge status={delivery.status} />
                    <ArrowRight className="h-4 w-4 text-muted-foreground" />
                  </div>
                </div>
              ))}
            </div>

            {state.error ? <p className="mt-4 text-sm text-amber-700">Fallback reason: {state.error.message}</p> : null}
          </CardContent>
        </Card>
      </section>
    </div>
  );
}
