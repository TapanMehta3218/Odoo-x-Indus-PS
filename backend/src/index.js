require('dotenv/config');
const express = require('express');
const cors = require('cors');
const http = require('http');
const { initPgListener } = require('./realtime/pg-listener');
const { initWsGateway } = require('./realtime/ws-gateway');
const { auditRequest } = require('./middleware/audit.middleware');

const app = express();

app.use(cors());
app.use(express.json());
app.use(auditRequest);

const apiRouter = express.Router();

apiRouter.use('/health', require('./modules/health/health.routes'));
apiRouter.use('/auth', require('./modules/auth/auth.routes'));
apiRouter.use('/categories', require('./modules/categories/category.routes'));
apiRouter.use('/uom', require('./modules/uom/uom.routes'));
apiRouter.use('/products', require('./modules/products/product.routes'));
apiRouter.use('/warehouses', require('./modules/warehouses/warehouse.routes'));
apiRouter.use('/locations', require('./modules/locations/location.routes'));
apiRouter.use('/suppliers', require('./modules/suppliers/supplier.routes'));
apiRouter.use('/customers', require('./modules/customers/customer.routes'));
apiRouter.use('/receipts', require('./modules/receipts/receipt.routes'));
apiRouter.use('/deliveries', require('./modules/deliveries/delivery.routes'));
apiRouter.use('/transfers', require('./modules/transfers/transfer.routes'));
apiRouter.use('/adjustments', require('./modules/adjustments/adjustment.routes'));
apiRouter.use('/ledger', require('./modules/ledger/ledger.routes'));
apiRouter.use('/stock', require('./modules/stock/stock.routes'));
apiRouter.use('/dashboard', require('./modules/dashboard/dashboard.routes'));

app.use('/api', apiRouter);
app.use('/', apiRouter);

app.get('/', (_req, res) => {
  return res.status(200).json({ success: true, data: { status: 'ok', service: 'inventory-backend' } });
});

const server = http.createServer(app);

server.listen(process.env.PORT || 3000, () => {
  console.log(`Server running on http://localhost:${process.env.PORT || 3000}`);
});

initPgListener();
initWsGateway(server);

module.exports = server;
