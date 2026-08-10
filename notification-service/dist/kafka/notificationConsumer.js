import { consumer } from "../config/kafka.js";
import { NotificationService } from "../services/NotificationService.js";
import { Logger } from "../utils/Logger.js";
const notificationService = new NotificationService();
export async function startNotificationConsumer() {
    try {
        // 1. Subscribe to both topics
        await consumer.subscribe({ topic: "due.created", fromBeginning: true });
        await consumer.subscribe({ topic: "due.paid", fromBeginning: true });
        Logger.info("Notification Consumer: Subscribed to 'due.created' and 'due.paid'");
        // 2. Message Loop
        await consumer.run({
            eachMessage: async ({ topic, partition, message }) => {
                if (!message.value)
                    return;
                const payload = JSON.parse(message.value.toString());
                Logger.info(`📥 [Notification Service] Received event on topic: '${topic}'`);
                if (topic === "due.created") {
                    await notificationService.handleDueCreated(payload);
                }
                else if (topic === "due.paid") {
                    await notificationService.handleDuePaid(payload);
                }
            },
        });
    }
    catch (error) {
        Logger.error("❌ Notification Consumer Error:", error);
    }
}
