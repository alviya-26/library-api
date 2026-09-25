import { Kafka, Partitioners } from "kafkajs";
import dotenv from "dotenv";
import { Logger } from "../utils/Logger.js";
dotenv.config();
const REQUIRED_TOPICS = [
    "loan.overdue",
    "payment.requested",
    "due.created",
    "due.paid"
];
export const kafka = new Kafka({
    clientId: process.env.KAFKA_CLIENT_ID || "payment-service",
    brokers: [process.env.KAFKA_BROKER || "localhost:9092"],
    retry: {
        retries: 2, // Reduce retries so dev startup fails fast without long delays
    },
});
export const producer = kafka.producer({ createPartitioner: Partitioners.DefaultPartitioner, });
export const consumer = kafka.consumer({ groupId: "payment-service-group" });
export async function connectKafka() {
    const admin = kafka.admin();
    try {
        // Connect Admin and check/create missing topics
        await admin.connect();
        Logger.info("Kafka Admin: Connected");
        const existingTopics = await admin.listTopics();
        const topicsToCreate = REQUIRED_TOPICS.filter((topic) => !existingTopics.includes(topic)).map((topic) => ({
            topic,
            numPartitions: 1,
            replicationFactor: 1,
        }));
        if (topicsToCreate.length > 0) {
            await admin.createTopics({
                topics: topicsToCreate,
                waitForLeaders: true,
            });
            Logger.info(`Created missing topics: ${topicsToCreate.map((t) => t.topic).join(", ")}`);
            // Pause 1.5s to let Kafka finish partition leader assignment across the cluster
            await new Promise((resolve) => setTimeout(resolve, 1500));
        }
        else {
            Logger.info("Kafka Admin: All required topics exist.");
        }
    }
    catch (error) {
        Logger.error("Kafka Admin Error during topic setup:", error);
    }
    finally {
        await admin.disconnect();
    }
    try {
        await producer.connect();
        Logger.info("Kafka Producer Connected");
        await consumer.connect();
        Logger.info("Kafka Consumer Connected");
    }
    catch (error) {
        Logger.warn("Kafka unavailable. Running app without messaging.");
    }
}
