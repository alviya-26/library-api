import app from "./app.js";
import { AppDataSource } from "./data-source.js";
import { connectKafka } from "./config/kafka.js";
import dotenv from "dotenv";
import client from "prom-client";
import type { Request, Response } from "express";
import { Logger } from "./utils/Logger.js";
import { startPaymentConsumer } from "./kafka/paymentConsumer.js";
import { metricsMiddleware, setupMetricsEndpoint } from "./metrics.js";


dotenv.config();

const PORT = process.env.PORT || 3001;

// client.collectDefaultMetrics({ register: client.register });

// app.get("/metrics", async (_req: Request, res: Response) => {
//   try {
//     res.set("Content-Type", client.register.contentType);
//     res.end(await client.register.metrics());
//   } catch (err) {
//     Logger.error("Metrics endpoint failed", err);
//     res.status(500).end(err);
//   }
// });

app.use(metricsMiddleware);

// 3. Register the /metrics endpoint
setupMetricsEndpoint(app);


async function startServer() {
  try {
    // Connect DB
    await AppDataSource.initialize();
    Logger.info("Database Connected");

    // Connect Kafka non-blockingly
    await connectKafka();

    // Start listening for incoming Kafka events 
    await startPaymentConsumer();

    // Start HTTP Server
    app.listen(PORT, () => {
      Logger.info(`Server running on http://localhost:${PORT}`);
      Logger.info(`Swagger UI: http://localhost:${PORT}/api-docs`);
    });
  } catch (error) {
    Logger.error("Failed to start server", error);
    process.exit(1);
  }
}

startServer();