const VALID_SOURCES = ['ARXIV', 'HACKERNEWS', 'REDDIT', 'RSS'];

export function validateId(req, res, next) {
  const id = parseInt(req.params.id, 10);
  if (!Number.isInteger(id) || id < 1) {
    return res.status(400).json({ error: 'Invalid id — must be a positive integer' });
  }
  req.params.id = id;
  next();
}

export function validateQueryParams(req, res, next) {
  const { source, page } = req.query;

  if (source && !VALID_SOURCES.includes(source.toUpperCase())) {
    return res.status(400).json({ error: `Invalid source. Must be one of: ${VALID_SOURCES.join(', ')}` });
  }

  if (page !== undefined) {
    const p = parseInt(page, 10);
    if (!Number.isInteger(p) || p < 1) {
      return res.status(400).json({ error: 'Invalid page — must be a positive integer' });
    }
  }

  next();
}
