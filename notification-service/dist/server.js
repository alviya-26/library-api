import express from "express";
import dotenv from "dotenv";
import client from "prom-client";
import { AppDataSource } from "./data-source.js";
import { connectKafka } from "./config/kafka.js";
import { startNotificationConsumer } from "./kafka/notificationConsumer.js";
import { NotificationService } from "./services/NotificationService.js";
import { Logger } from "./utils/Logger.js";
dotenv.config();
const app = express();
const PORT = process.env.PORT || 3002;
const notificationService = new NotificationService();
app.use(express.json());
client.collectDefaultMetrics({ register: client.register });
app.get("/metrics", async (req, res) => {
    try {
        res.set("Content-Type", client.register.contentType);
        res.end(await client.register.metrics());
    }
    catch (err) {
        Logger.error("Metrics endpoint failed", err);
        res.status(500).end(err);
    }
});
app.get("/getAll", notificationService.getAllNotifications);
async function startServer() {
    try {
        // 1. Connect Database
        await AppDataSource.initialize();
        Logger.info("Notification Database Connected");
        // 2. Connect Kafka
        await connectKafka();
        // 3. Start HTTP Server
        app.listen(PORT, () => {
            Logger.info(`Notification Service running on http://localhost:${PORT}`);
        });
        void startNotificationConsumer();
    }
    catch (error) {
        Logger.error("Failed to start Notification Service:", error);
        process.exit(1);
    }
}
startServer();
