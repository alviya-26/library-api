import express from "express";
import dotenv from "dotenv";
import { AppDataSource } from "./data-source.js";
import { connectKafka } from "./config/kafka.js";
import { startNotificationConsumer } from "./kafka/notificationConsumer.js";
import { Logger } from "./utils/Logger.js";
dotenv.config();
const app = express();
const PORT = process.env.PORT || 3002;
app.use(express.json());
async function startServer() {
    try {
        // 1. Connect Database
        await AppDataSource.initialize();
        Logger.info("✅ Notification Database Connected");
        // 2. Connect Kafka & Start Consumer Loop
        await connectKafka();
        await startNotificationConsumer();
        // 3. Start HTTP Server
        app.listen(PORT, () => {
            Logger.info(`🚀 Notification Service running on http://localhost:${PORT}`);
        });
    }
    catch (error) {
        Logger.error("❌ Failed to start Notification Service:", error);
        process.exit(1);
    }
}
startServer();
