import type { Request, Response, NextFunction } from 'express';
import { Logger } from '../utils/Logger.ts';

export const globalErrorHandler = (err: any, req: Request, res: Response, next: NextFunction) => {
  const message = err?.message || 'Unknown server error';

  Logger.error('API Error', {
    method: req.method,
    url: req.originalUrl,
    message,
    stack: err?.stack || undefined,
    error: err,
  });

  if (res.headersSent) {
    next(err);
    return;
  }

  // Check for specific service layer business errors
  if (typeof message === 'string' && message.includes('not found')) {
    res.status(404).json({ success: false, error: message });
    return;
  }

  if (typeof message === 'string' && (message.includes('already exists') || message.includes('Conflict'))) {
    res.status(409).json({ success: false, error: message });
    return;
  }

  if (err?.name === 'QueryFailedError') {
    // Catch database-level constraint violations (e.g., duplicate entries) safely
    res.status(400).json({ success: false, error: 'Database operation rejected due to invalid data format.' });
    return;
  }

  // Fallback Catch-All for unexpected runtime crashes (500 Internal Server Error)
  res.status(500).json({ success: false, error: 'An unexpected internal server error occurred.' });
};