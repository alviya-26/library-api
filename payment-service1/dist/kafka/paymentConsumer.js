import { consumer } from "../config/kafka.js";
import { DueService } from "../services/DueService.js";
import { Logger } from "../utils/Logger.js";
const dueService = new DueService();
export async function startPaymentConsumer(retries = 3) {
    try {
        await consumer.subscribe({ topic: "loan.overdue", fromBeginning: true });
        await consumer.subscribe({ topic: "due.payment", fromBeginning: true });
        Logger.info("Payment Consumer: Listening for 'loan.overdue' and 'due.payment' topics...");
        await consumer.run({
            eachMessage: async ({ topic, partition, message }) => {
                if (!message.value)
                    return;
                const rawMessage = message.value.toString();
                const payload = JSON.parse(rawMessage);
                Logger.info(`[Kafka Message Received] Topic: ${topic} | Partition: ${partition}`);
                // Route incoming events based on topic name
                if (topic === "loan.overdue") {
                    Logger.info(`Processing 'loan.overdue' for Loan ID: ${payload.loan_id}, User-Email: ${payload.user_email}`);
                    try {
                        // Triggers createDue directly from Kafka event
                        await dueService.createDue(payload);
                    }
                    catch (err) {
                        Logger.error(`Failed processing overdue loan ID: ${payload.loan_id}`, err);
                    }
                }
                else if (topic === "due.payment") {
                    Logger.info(`[Kafka] Received 'due.payment' for Due ID: ${payload.due_id}`);
                    try {
                        // Triggers markAsPaid directly from Kafka event
                        await dueService.markAsPaid(payload.due_id, payload.user_id);
                    }
                    catch (err) {
                        Logger.error(`Failed processing payment for Due ID: ${payload.due_id}`, err);
                    }
                }
            },
        });
    }
    catch (error) {
        if (retries > 0) {
            Logger.warn(`Consumer subscription failed. Retrying in 2 seconds... (${retries} retries left)`);
            await new Promise((res) => setTimeout(res, 2000));
            return startPaymentConsumer(retries - 1);
        }
        Logger.error("Payment Consumer Error:", error);
    }
}
