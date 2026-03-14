function ok(res, data, statusCode = 200) {
  return res.status(statusCode).json({ success: true, data });
}

function created(res, data) {
  return res.status(201).json({ success: true, data });
}

function paginated(res, result) {
  return res.status(200).json({
    success: true,
    data: result.data,
    pagination: { page: result.page, limit: result.limit, total: result.total },
  });
}

function fail(res, message, statusCode = 400) {
  return res.status(statusCode).json({ success: false, message });
}

function serverError(res) {
  return res.status(500).json({ success: false, message: 'Internal server error' });
}

module.exports = { ok, created, paginated, fail, serverError };
