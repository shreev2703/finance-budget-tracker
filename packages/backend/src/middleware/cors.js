// Lets the deployed frontend (a different domain from the API) call the API from the browser.
// Only the origins listed in CORS_ORIGIN (comma-separated) get CORS headers; every other site is
// blocked by the browser. Unset means same-origin only, which is all local dev needs (Vite proxies /api).
export function cors(allowedOrigins = '') {
  const allowed = new Set(
    allowedOrigins
      .split(',')
      .map((origin) => origin.trim().replace(/\/$/, ''))
      .filter(Boolean),
  );

  return (req, res, next) => {
    const origin = req.get('Origin');
    if (!origin || !allowed.has(origin)) return next();

    res.set('Access-Control-Allow-Origin', origin);
    res.vary('Origin');
    if (req.method !== 'OPTIONS') return next();

    // Preflight: the browser asks before sending the Authorization header or a JSON body.
    res.set('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE');
    res.set('Access-Control-Allow-Headers', 'Authorization, Content-Type');
    res.set('Access-Control-Max-Age', '600');
    res.sendStatus(204);
  };
}
