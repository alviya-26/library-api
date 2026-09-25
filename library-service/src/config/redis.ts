import { Redis } from "ioredis";
import { Logger } from "../utils/Logger.ts";

const REDIS_HOST = process.env.REDIS_HOST || "localhost";
const REDIS_PORT = Number(process.env.REDIS_PORT) || 6379;

export const redis = new Redis({
  host: REDIS_HOST,
  port: REDIS_PORT,
  maxRetriesPerRequest: 3,
});

redis.on("connect", () => Logger.info("Redis Connected")); // this works even before the db connection in server.ts ??? How? Why?
redis.on("error", (err) => Logger.error("Redis Error:", err));
