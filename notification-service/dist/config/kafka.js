import { Kafka, logLevel } from "kafkajs";
import dotenv from "dotenv";
import { Logger } from "../utils/Logger.js";
dotenv.config();
const REQUIRED_TOPICS = [
    "due.created",
    "due.paid"
];
export const kafka = new Kafka({
    clientId: process.env.KAFKA_CLIENT_ID || "notification-service",
    brokers: [process.env.KAFKA_BROKER || "localhost:9092"],
    logLevel: logLevel.ERROR,
    retry: { retries: 3 },
});
export const consumer = kafka.consumer({ groupId: "notification-service-group" });
export async function connectKafka() {
    const admin = kafka.admin();
    try {
        await admin.connect();
        const existingTopics = await admin.listTopics();
        const topicsToCreate = REQUIRED_TOPICS.filter((t) => !existingTopics.includes(t)).map((topic) => ({
            topic,
            numPartitions: 1,
            replicationFactor: 1,
        }));
        if (topicsToCreate.length > 0) {
            await admin.createTopics({ topics: topicsToCreate, waitForLeaders: true });
            Logger.info(`Created topics: ${topicsToCreate.map((t) => t.topic).join(", ")}`);
        }
    }
    catch (error) {
        Logger.error("Kafka Admin error:", error);
    }
    finally {
        await admin.disconnect();
    }
    await consumer.connect();
    Logger.info("Kafka Consumer Connected.");
}
