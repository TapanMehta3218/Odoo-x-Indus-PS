import {
  mockDeliveries,
  mockProducts,
  mockReceipts,
  mockStock,
  mockWarehouses,
} from './mockData';
import { apiRequest } from './api';

function withAuth(token, options = {}) {
  if (!token) {
    return options;
  }

  return {
    ...options,
    headers: {
      ...(options.headers ?? {}),
      Authorization: `Bearer ${token}`,
    },
  };
}

function delay(result) {
  return new Promise((resolve) => {
    window.setTimeout(() => resolve(result), 180);
  });
}

function paginate(items, page = 1, limit = 8) {
  const safePage = Number(page) || 1;
  const safeLimit = Number(limit) || 8;
  const startIndex = (safePage - 1) * safeLimit;

  return {
    data: items.slice(startIndex, startIndex + safeLimit),
    pagination: {
      page: safePage,
      limit: safeLimit,
      total: items.length,
    },
  };
}

function getLowStockCount(stockRows) {
  return stockRows.filter((row) => Number(row.free_to_use ?? 0) <= Number(row.reorder_level ?? 0)).length;
}

function getPendingCount(rows) {
  return rows.filter((row) => !['done', 'canceled'].includes(String(row.status ?? '').toLowerCase())).length;
}

function deriveDashboardKpis() {
  return {
    total_products: mockProducts.length,
    low_stock_items: getLowStockCount(mockStock),
    pending_receipts: getPendingCount(mockReceipts),
    pending_deliveries: getPendingCount(mockDeliveries),
  };
}

export const inventoryApi = {
  async getDashboardKpis(token) {
    try {
      const payload = await apiRequest('/dashboard/kpis', withAuth(token));
      return {
        data: payload?.data ?? deriveDashboardKpis(),
        mode: 'api',
      };
    } catch (error) {
      return delay({
        data: deriveDashboardKpis(),
        mode: 'mock',
        error,
      });
    }
  },

  async getProducts({ token, page = 1, limit = 8, sku = '' } = {}) {
    try {
      const query = sku
        ? `/products/search?sku=${encodeURIComponent(sku)}`
        : `/products?page=${page}&limit=${limit}`;
      const payload = await apiRequest(query, withAuth(token));
      const items = Array.isArray(payload?.data) ? payload.data : [];
      const pagination = payload?.pagination ?? {
        page,
        limit,
        total: items.length,
      };

      return {
        data: items,
        pagination,
        mode: 'api',
      };
    } catch (error) {
      const filteredProducts = mockProducts.filter((product) => {
        if (!sku) {
          return true;
        }

        const needle = sku.toLowerCase();
        return product.sku.toLowerCase().includes(needle) || product.name.toLowerCase().includes(needle);
      });

      return delay({
        ...paginate(filteredProducts, page, limit),
        mode: 'mock',
        error,
      });
    }
  },

  async getWarehouses(token) {
    try {
      const payload = await apiRequest('/warehouses', withAuth(token));
      return {
        data: Array.isArray(payload?.data) ? payload.data : [],
        mode: 'api',
      };
    } catch (error) {
      return delay({
        data: mockWarehouses,
        mode: 'mock',
        error,
      });
    }
  },

  async getStock(token) {
    try {
      const payload = await apiRequest('/stock', withAuth(token));
      return {
        data: Array.isArray(payload?.data) ? payload.data : [],
        mode: 'api',
      };
    } catch (error) {
      return delay({
        data: mockStock,
        mode: 'mock',
        error,
      });
    }
  },

  async getReceipts(token) {
    try {
      const payload = await apiRequest('/receipts', withAuth(token));
      return {
        data: Array.isArray(payload?.data) ? payload.data : [],
        mode: 'api',
      };
    } catch (error) {
      return delay({
        data: mockReceipts,
        mode: 'mock',
        error,
      });
    }
  },

  async getDeliveries(token) {
    try {
      const payload = await apiRequest('/deliveries', withAuth(token));
      return {
        data: Array.isArray(payload?.data) ? payload.data : [],
        mode: 'api',
      };
    } catch (error) {
      return delay({
        data: mockDeliveries,
        mode: 'mock',
        error,
      });
    }
  },
};
