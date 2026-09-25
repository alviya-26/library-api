import { kafkaFailedCounter } from "../metrics.ts";
import { Logger } from "./Logger.ts";

const configuredRetryCount = Number.parseInt(process.env.KAFKA_PUBLISH_RETRIES || "3", 10);
const configuredRetryDelayMs = Number.parseInt(process.env.KAFKA_PUBLISH_RETRY_DELAY_MS || "500", 10);
const retryCount = Number.isFinite(configuredRetryCount) ? Math.max(0, configuredRetryCount) : 3;
const retryDelayMs = Number.isFinite(configuredRetryDelayMs) ? Math.max(0, configuredRetryDelayMs) : 500;

export async function publishWithRetry(operation: () => Promise<unknown>, eventName: string): Promise<void> {
  const maxAttempts = Math.max(1, retryCount + 1);

  for (let attempt = 1; attempt <= maxAttempts; attempt += 1) {
    try {
      await operation();
      return;
    } catch (error) {
      if (attempt === maxAttempts) {
        // Increment the counter on failure
        kafkaFailedCounter.inc({
          service: 'library-service', 
          topic: eventName,
          operation: 'produce',
        });

        Logger.error(`[KAFKA] Failed to publish ${eventName} after ${maxAttempts} attempts`, error);
        throw error;
      }

      const delay = retryDelayMs * 2 ** (attempt - 1);
      Logger.warn(`[KAFKA] Publish failed for ${eventName}; retrying`, {
        attempt,
        nextAttempt: attempt + 1,
        delayMs: delay,
        error,
      });
      await new Promise((resolve) => setTimeout(resolve, delay));
    }
  }
}