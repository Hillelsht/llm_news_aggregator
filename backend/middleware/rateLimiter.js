const requests = new Map();

// 10 requests per minute per IP for AI endpoints
export function rateLimiter(req, res, next) {
  const ip = req.ip;
  const now = Date.now();
  const windowMs = 60 * 1000;
  const limit = 10;

  if (!requests.has(ip)) {
    requests.set(ip, []);
  }

  const timestamps = requests.get(ip).filter(t => now - t < windowMs);
  timestamps.push(now);
  requests.set(ip, timestamps);

  if (timestamps.length > limit) {
    return res.status(429).json({ error: 'Too many requests. Try again in a minute.' });
  }

  next();
}
