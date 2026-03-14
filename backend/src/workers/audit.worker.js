require('dotenv/config');
const { Worker } = require('bullmq');
const { AUDIT_QUEUE_NAME } = require('../queues/audit.queue');
const redisOptions = require('../config/redis-options');

console.log('[audit-worker] Starting, queue:', AUDIT_QUEUE_NAME);

const worker = new Worker(
  AUDIT_QUEUE_NAME,
  async (job) => {
    console.log('[audit]', JSON.stringify({ event: job.name, payload: job.data }));
    // TODO: persist to audit_log table when schema is extended
  },
  {
    connection: redisOptions,
    concurrency: 4,
  }
);

worker.on('completed', (job) => {
  console.log('[audit-worker] completed job:', job.id);
});

worker.on('failed', (job, error) => {
  console.error('[audit-worker] failed job:', job?.id, error?.message);
});

worker.on('error', (error) => {
  console.error('[audit-worker] worker error:', error.message);
});

process.on('SIGTERM', async () => {
  console.log('[audit-worker] SIGTERM received, closing worker gracefully');
  await worker.close();
  process.exit(0);
});

process.on('SIGINT', async () => {
  await worker.close();
  process.exit(0);
});
