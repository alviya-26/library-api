import { Kafka, logLevel, Partitioners } from "kafkajs";
import type { Producer } from "kafkajs";
import dotenv from "dotenv";
import { Logger } from "../utils/Logger.ts";

// List of all topics used across your microservices
const REQUIRED_TOPICS = [
  "loan.overdue",
  "due.paid",
  "due.payment",
  "due.created"
];

dotenv.config();

export const kafka = new Kafka({
  clientId: process.env.KAFKA_CLIENT_ID || "library-service", // library-service
  brokers: [process.env.KAFKA_BROKER || "localhost:9092"],
  logLevel: logLevel.ERROR,
  retry: {
    retries: 2, // Reduce retries so dev startup fails fast without long delays
  },
});

export const producer = kafka.producer({ createPartitioner: Partitioners.DefaultPartitioner, });

export const consumer = kafka.consumer({ 
  groupId: "library-service-group" 
});

export async function connectKafka() {
  const admin = kafka.admin();

  try {
    await admin.connect();
    Logger.info("[KAFKA] Kafka Admin: Connected successfully.");

    // Fetch existing topics from the cluster
    const existingTopics = await admin.listTopics();

    // Filter out topics that don't exist yet
    const topicsToCreate = REQUIRED_TOPICS.filter(
      (topic) => !existingTopics.includes(topic)
    ).map((topic) => ({
      topic,
      numPartitions: 1,      // Adjust based on your scale needs
      replicationFactor: 1,  // Standard for single-broker local development
    }));

    if (topicsToCreate.length > 0) {
      const created = await admin.createTopics({
        topics: topicsToCreate,
        waitForLeaders: true,
      });

      if (created) {
        Logger.info(`[KAFKA] Kafka Admin: Created missing topics: ${topicsToCreate.map((t) => t.topic).join(", ")}`);
      }
    } else {
      Logger.info("[KAFKA] Kafka Admin: All required topics already exist.");
    }
  } catch (error: any) {
    Logger.error("[KAFKA] Kafka Admin Error while setting up topics:", error);
  } finally {
    await admin.disconnect();
    Logger.info("[KAFKA] Kafka Admin: Disconnected.");
  }
  try {
    await producer.connect();
    Logger.info("[KAFKA] Kafka Producer Connected");

    await consumer.connect();
    Logger.info("[KAFKA] Kafka Consumer Connected");
  } catch (error) {
    Logger.warn("[KAFKA] Kafka unavailable. Running app without messaging.");
  }
}


