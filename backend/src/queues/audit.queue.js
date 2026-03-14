const { Queue } = require('bullmq');
const redisOptions = require('../config/redis-options');

const AUDIT_QUEUE_NAME = 'audit-events';
let auditQueue;

function getAuditQueue() {
  if (!auditQueue) {
    auditQueue = new Queue(AUDIT_QUEUE_NAME, {
      connection: redisOptions,
      defaultJobOptions: {
        removeOnComplete: 500,
        removeOnFail: 500,
      },
    });
  }

  return auditQueue;
}

async function enqueueAuditEvent(event, payload) {
  const queue = getAuditQueue();
  await queue.add(event, payload, {
    attempts: 2,
    backoff: {
      type: 'exponential',
      delay: 500,
    },
  });
}

function initAuditWorker() {
  if (auditWorker) {
    return auditWorker;
  }

  auditWorker = new Worker(
    AUDIT_QUEUE_NAME,
    async (job) => {
      const { event, payload } = {
        event: job.name,
        payload: job.data,
      };

      console.log('[audit]', JSON.stringify({ event, payload }));
    },
    {
      connection: redisOptions,
      concurrency: 4,
    }
  );

  auditWorker.on('failed', (job, error) => {
    console.error('Audit worker job failed:', job?.id, error?.message);
  });

  return auditWorker;
}

async function getAuditQueueHealth() {
  try {
    const queue = getAuditQueue();
    const [waiting, active, delayed, failed] = await Promise.all([
      queue.getWaitingCount(),
      queue.getActiveCount(),
      queue.getDelayedCount(),
      queue.getFailedCount(),
    ]);

    return {
      ok: true,
      queue: AUDIT_QUEUE_NAME,
      waiting,
      active,
      delayed,
      failed,
    };
  } catch (error) {
    return {
      ok: false,
      queue: AUDIT_QUEUE_NAME,
      message: error.message,
    };
  }
}

module.exports = {
  getAuditQueue,
  enqueueAuditEvent,
  AUDIT_QUEUE_NAME,
  getAuditQueueHealth,
};
