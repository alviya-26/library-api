import app from "./app.js";
import { AppDataSource } from "./data-source.js";
import { connectKafka } from "./config/kafka.js";
// import { OutboxRelay } from "../config/OutboxRelay.js";
import dotenv from "dotenv";
import { Logger } from "./utils/Logger.js";
import { startPaymentConsumer } from "./kafka/paymentConsumer.js";

dotenv.config();

const PORT = process.env.PORT || 3001;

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
    console.error("Failed to start server:", error);
    process.exit(1);
  }
}

startServer();