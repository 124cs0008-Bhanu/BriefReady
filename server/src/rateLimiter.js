import rateLimit from 'express-rate-limit';

/**
 * Creates rate-limiting middleware for /api/analyze.
 */
export function createAnalyzeRateLimiter() {
  const windowMs = Number(process.env.RATE_LIMIT_WINDOW_MS) || 15 * 60 * 1000;
  const max = Number(process.env.RATE_LIMIT_MAX) || 30;

  return rateLimit({
    windowMs,
    max,
    standardHeaders: true,
    legacyHeaders: false,
    message: {
      error: 'Too many analysis requests from this IP. Please wait a moment and try again.',
      code: 'RATE_LIMITED',
    },
  });
}
