const pool = require('../../db');
const redis = require('../../config/redis');
const { getAuditQueueHealth } = require('../../queues/audit.queue');

async function getHealth(_req, res) {
  const checks = {
    api: { ok: true },
  };

  try {
    await pool.query('SELECT 1');
    checks.postgres = { ok: true };
  } catch (error) {
    checks.postgres = { ok: false, message: error.message };
  }

  try {
    const pong = await redis.ping();
    checks.redis = { ok: pong === 'PONG', message: pong };
  } catch (error) {
    checks.redis = { ok: false, message: error.message };
  }

  checks.bullmq = await getAuditQueueHealth();

  const isHealthy = Object.values(checks).every((entry) => entry.ok);

  return res.status(isHealthy ? 200 : 503).json({
    success: isHealthy,
    data: {
      checks,
      timestamp: new Date().toISOString(),
    },
    message: isHealthy ? 'All services healthy' : 'One or more services are unavailable',
  });
}

module.exports = {
  getHealth,
};
