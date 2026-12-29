export const MAX_REQUEST_CHARS = 5000;

/**
 * Validates the incoming /api/analyze request body.
 * Never mutates or trims the stored original requestText.
 */
export function validateAnalyzeInput(req, res, next) {
  const body = req.body;

  if (!body || typeof body !== 'object' || typeof body.requestText !== 'string') {
    return res.status(400).json({
      error: 'Please provide a project request as text.',
      code: 'INVALID_INPUT',
    });
  }

  const rawText = body.requestText;

  if (rawText.trim().length === 0) {
    return res.status(400).json({
      error: 'Project request cannot be empty. Paste a client message or try an example.',
      code: 'EMPTY_INPUT',
    });
  }

  if (rawText.length > MAX_REQUEST_CHARS) {
    return res.status(413).json({
      error: `Project request exceeds the ${MAX_REQUEST_CHARS.toLocaleString()} character limit (${rawText.length.toLocaleString()} characters provided).`,
      code: 'INPUT_TOO_LONG',
      maxLength: MAX_REQUEST_CHARS,
      actualLength: rawText.length,
    });
  }

  req.validatedRequestText = rawText;
  return next();
}
