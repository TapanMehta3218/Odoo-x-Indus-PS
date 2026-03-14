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

apiRouter.use('/health', require('./routes/health.routes'));
apiRouter.use('/auth', require('./routes/auth.routes'));
apiRouter.use('/categories', require('./routes/category.routes'));
apiRouter.use('/uom', require('./routes/uom.routes'));
apiRouter.use('/products', require('./routes/product.routes'));
apiRouter.use('/warehouses', require('./routes/warehouse.routes'));
apiRouter.use('/locations', require('./routes/location.routes'));
apiRouter.use('/suppliers', require('./routes/supplier.routes'));
apiRouter.use('/customers', require('./routes/customer.routes'));
apiRouter.use('/receipts', require('./routes/receipt.routes'));
apiRouter.use('/deliveries', require('./routes/delivery.routes'));
apiRouter.use('/transfers', require('./routes/transfer.routes'));
apiRouter.use('/adjustments', require('./routes/adjustment.routes'));
apiRouter.use('/ledger', require('./routes/ledger.routes'));
apiRouter.use('/stock', require('./routes/stock.routes'));
apiRouter.use('/dashboard', require('./routes/dashboard.routes'));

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
