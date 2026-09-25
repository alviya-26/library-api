import type { Express, Request, Response, NextFunction } from 'express';
import client from 'prom-client';
import { Logger } from './utils/Logger.ts';

// 1. Enable default process metrics (CPU, Memory, Garbage Collection, Event Loop)
client.collectDefaultMetrics({
  prefix: 'nodejs_',
});

// 2. Define custom HTTP metrics
export const httpRequestCounter = new client.Counter({
  name: 'http_requests_total',
  help: 'Total number of HTTP requests processed',
  labelNames: ['method', 'route', 'status_code'],
});

export const httpRequestDurationHistogram = new client.Histogram({
  name: 'http_request_duration_seconds',
  help: 'Duration of HTTP requests in seconds',
  labelNames: ['method', 'route', 'status_code'],
  buckets: [0.005, 0.01, 0.025, 0.05, 0.1, 0.25, 0.5, 1, 2.5, 5], // Response time buckets in seconds
});

export const kafkaFailedCounter = new client.Counter({
  name: 'kafka_messages_failed_total',
  help: 'Total number of failed Kafka message operations',
  labelNames: ['service', 'topic', 'operation'], // e.g., operation: 'produce' | 'consume'
});
// Initialize zero counters for active topics on startup
const SERVICE_NAME = process.env.SERVICE_NAME || 'library-service';
['loan.overdue', 'due.payment'].forEach((topic) => {
  kafkaFailedCounter.labels({ service: SERVICE_NAME, topic, operation: 'produce' }).inc(0);
});

/**
 * Middleware to measure request rate and duration
 */
export const metricsMiddleware = (req: Request, res: Response, next: NextFunction) => {
  // Ignore Prometheus scraping endpoints
  if (req.path === '/metrics' || req.originalUrl === '/metrics') {
    return next();
  }
  
  const start = process.hrtime();

  res.on('finish', () => {
    // Resolve route path or fallback to raw path
    const route = req.route ? req.route.path : req.path;
    const labels = {
      method: req.method,
      route: route,
      status_code: res.statusCode.toString(),
    };

    // Calculate duration in seconds
    const diff = process.hrtime(start);
    const durationInSeconds = diff[0] + diff[1] / 1e9;

    // Increment request count and record duration
    httpRequestCounter.inc(labels);
    httpRequestDurationHistogram.observe(labels, durationInSeconds);
  });

  next();
};

/**
 * Attaches the /metrics endpoint to an Express app instance
 */
export const setupMetricsEndpoint = (app: Express) => {
  app.get('/metrics', async (_req: Request, res: Response) => {
    try {
      res.set('Content-Type', client.register.contentType);
      res.end(await client.register.metrics());
    } catch (err) {
      Logger.error('Metrics endpoint failed', err);
      res.status(500).end(err);
    }
  });
};