const { enqueueAuditEvent } = require('../queues/audit.queue');

const MUTATING_METHODS = new Set(['POST', 'PATCH', 'PUT', 'DELETE']);

function auditRequest(req, res, next) {
  if (!MUTATING_METHODS.has(req.method)) {
    return next();
  }

  const startedAt = Date.now();

  res.on('finish', async () => {
    try {
      await enqueueAuditEvent('http.request.mutating', {
        method: req.method,
        path: req.originalUrl,
        statusCode: res.statusCode,
        durationMs: Date.now() - startedAt,
        userId: req.user?.userId || null,
        role: req.user?.role || null,
        requestedAt: new Date(startedAt).toISOString(),
      });
    } catch (error) {
      console.error('Failed to enqueue audit event:', error.message);
    }
  });

  return next();
}

module.exports = {
  auditRequest,
};
