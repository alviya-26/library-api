import { Logger } from '../utils/Logger.ts';

export interface DatabaseRetryConfig {
  retryAttempts?: number;
  retryDelayMs?: number;
}

export let isDatabaseConnected = true;

export const setDatabaseConnected = (value: boolean) => {
  isDatabaseConnected = value;
};

const sleep = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

export const ensureDatabaseConnection = async (
  config: DatabaseRetryConfig = {},
): Promise<void> => {
  const retryAttempts = config.retryAttempts ?? 3;
  const retryDelayMs = config.retryDelayMs ?? 5000;

  if (isDatabaseConnected) {
    return;
  }

  for (let attempt = 1; attempt <= retryAttempts; attempt += 1) {
    Logger.warn('retrying db connetion ', {
      attempt,
      retryAttempts,
      retryDelayMs,
    });
    await sleep(retryDelayMs);
  }

  setDatabaseConnected(true);
};

export const withDatabaseConnection = async <T>(
  action: () => T,
  config: DatabaseRetryConfig = {},
): Promise<T> => {
  await ensureDatabaseConnection(config);
  return action();
};
