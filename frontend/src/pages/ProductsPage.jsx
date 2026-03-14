import { motion } from 'framer-motion';
import { PackagePlus, Search } from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import { useAuth } from '../auth/useAuth';
import { Button } from '../components/ui/Button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../components/ui/Card';
import { Input } from '../components/ui/Input';
import { formatCompactNumber, formatCurrency } from '../lib/formatters';
import { inventoryApi } from '../lib/inventoryApi';

const PAGE_LIMIT = 6;

function MetricCard({ label, value, note }) {
  return (
    <Card className="rounded-2xl">
      <CardContent className="p-5">
        <p className="text-sm text-muted-foreground">{label}</p>
        <p className="mt-2 text-3xl font-semibold">{value}</p>
        <p className="mt-1 text-xs text-muted-foreground">{note}</p>
      </CardContent>
    </Card>
  );
}

export function ProductsPage() {
  const { token } = useAuth();
  const [query, setQuery] = useState('');
  const [draftQuery, setDraftQuery] = useState('');
  const [page, setPage] = useState(1);
  const [state, setState] = useState({
    data: [],
    pagination: { page: 1, limit: PAGE_LIMIT, total: 0 },
    loading: true,
    mode: 'api',
    error: null,
  });

  useEffect(() => {
    let cancelled = false;

    async function loadProducts() {
      setState((current) => ({ ...current, loading: true, error: null }));

      try {
        const result = await inventoryApi.getProducts({
          token,
          page,
          limit: PAGE_LIMIT,
          sku: query,
        });

        if (cancelled) {
          return;
        }

        setState({
          data: result.data,
          pagination: result.pagination,
          loading: false,
          mode: result.mode,
          error: result.error ?? null,
        });
      } catch (error) {
        if (!cancelled) {
          setState((current) => ({ ...current, loading: false, error, data: [] }));
        }
      }
    }

    loadProducts();

    return () => {
      cancelled = true;
    };
  }, [page, query, token]);

  const metrics = useMemo(() => {
    const totalValue = state.data.reduce((sum, item) => sum + Number(item.unit_cost ?? 0), 0);
    const categoryCount = new Set(state.data.map((item) => item.category ?? 'Uncategorized')).size;
    const reorderCount = state.data.filter((item) => Number(item.reorder_level ?? 0) <= 10).length;

    return [
      {
        label: 'Visible products',
        value: formatCompactNumber(state.pagination.total),
        note: 'Loaded from API contract or mock fallback',
      },
      {
        label: 'Average unit cost',
        value: formatCurrency(state.data.length ? totalValue / state.data.length : 0),
        note: 'Current page average purchase value',
      },
      {
        label: 'Categories',
        value: String(categoryCount),
        note: 'Distinct groupings in current result set',
      },
      {
        label: 'Low reorder thresholds',
        value: String(reorderCount),
        note: 'Products that need tighter replenishment planning',
      },
    ];
  }, [state.data, state.pagination.total]);

  const totalPages = Math.max(1, Math.ceil((state.pagination?.total ?? 0) / PAGE_LIMIT));

  function handleSearchSubmit(event) {
    event.preventDefault();
    setPage(1);
    setQuery(draftQuery.trim());
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 18 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35, ease: 'easeOut' }}
      className="space-y-5"
    >
      <section className="flex flex-col gap-4 rounded-2xl border bg-card p-5 lg:flex-row lg:items-end lg:justify-between">
        <div>
          <p className="eyebrow">Products</p>
          <h1 className="font-display text-4xl">Core item registry</h1>
          <p className="mt-2 max-w-2xl text-sm text-muted-foreground">
            Track catalog quality, SKU coverage, and reorder thresholds from one operational surface.
          </p>
        </div>
        <form onSubmit={handleSearchSubmit} className="flex w-full max-w-xl gap-2">
          <div className="relative flex-1">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              value={draftQuery}
              onChange={(event) => setDraftQuery(event.target.value)}
              placeholder="Search by SKU or product name"
              className="pl-9"
            />
          </div>
          <Button type="submit" variant="outline">Search</Button>
          <Button type="button" className="gap-2">
            <PackagePlus className="h-4 w-4" />
            Add product
          </Button>
        </form>
      </section>

      <section className="grid gap-3 md:grid-cols-2 xl:grid-cols-4">
        {metrics.map((metric) => (
          <MetricCard key={metric.label} {...metric} />
        ))}
      </section>

      <Card className="rounded-2xl">
        <CardHeader className="flex-row items-start justify-between gap-4">
          <div>
            <CardTitle className="text-2xl">Product list</CardTitle>
            <CardDescription>
              {state.mode === 'mock' ? 'Using mock data because the backend endpoint is not available yet.' : 'Connected to the backend contract.'}
            </CardDescription>
          </div>
          <div className="rounded-full bg-secondary px-3 py-1 text-xs text-muted-foreground">
            Page {state.pagination?.page ?? 1} of {totalPages}
          </div>
        </CardHeader>
        <CardContent>
          {state.loading ? (
            <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-3">
              {Array.from({ length: PAGE_LIMIT }).map((_, index) => (
                <div key={index} className="h-32 animate-pulse rounded-2xl bg-secondary" />
              ))}
            </div>
          ) : state.data.length === 0 ? (
            <div className="rounded-2xl border border-dashed bg-secondary/50 px-6 py-12 text-center">
              <p className="text-lg font-semibold">No products found</p>
              <p className="mt-2 text-sm text-muted-foreground">Try a different SKU search or adjust the backend seed data.</p>
            </div>
          ) : (
            <>
              <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-3">
                {state.data.map((product) => (
                  <article key={product.product_id} className="rounded-2xl border bg-background p-4">
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <p className="text-xs uppercase tracking-[0.18em] text-muted-foreground">{product.sku}</p>
                        <h3 className="mt-2 text-xl font-semibold">{product.name}</h3>
                      </div>
                      <div className="rounded-full bg-primary/10 px-3 py-1 text-xs font-semibold text-primary">
                        {product.category ?? 'Uncategorized'}
                      </div>
                    </div>
                    <div className="mt-6 grid grid-cols-2 gap-3 text-sm">
                      <div className="rounded-xl bg-secondary p-3">
                        <p className="text-xs text-muted-foreground">Unit cost</p>
                        <p className="mt-1 font-semibold">{formatCurrency(product.unit_cost)}</p>
                      </div>
                      <div className="rounded-xl bg-secondary p-3">
                        <p className="text-xs text-muted-foreground">Reorder level</p>
                        <p className="mt-1 font-semibold">{product.reorder_level}</p>
                      </div>
                    </div>
                  </article>
                ))}
              </div>

              <div className="mt-5 flex items-center justify-between gap-3">
                <p className="text-sm text-muted-foreground">
                  Showing {state.data.length} of {state.pagination?.total ?? 0} products
                </p>
                <div className="flex gap-2">
                  <Button variant="outline" onClick={() => setPage((current) => Math.max(1, current - 1))} disabled={page === 1}>
                    Previous
                  </Button>
                  <Button
                    variant="outline"
                    onClick={() => setPage((current) => Math.min(totalPages, current + 1))}
                    disabled={page >= totalPages}
                  >
                    Next
                  </Button>
                </div>
              </div>

              {state.error ? (
                <p className="mt-4 text-sm text-amber-700">
                  Falling back to local data: {state.error.message}
                </p>
              ) : null}
            </>
          )}
        </CardContent>
      </Card>
    </motion.div>
  );
}
