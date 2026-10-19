function headersForNextRequest(headers) {
  const sanitized = new Headers(headers);
  sanitized.delete('x-middleware-subrequest');
  return sanitized;
}

module.exports = { headersForNextRequest };
