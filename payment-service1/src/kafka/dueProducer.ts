import { producer } from "../config/kafka.js";
import { DueCreatedEvent, DuePaidEvent } from "../types/kafkaEvents.js";
import {Logger} from "../utils/Logger.js";

export async function publishDueCreatedEvent(eventData: DueCreatedEvent): Promise<void> {
  try {
    await producer.send({
      topic: "due.created",
      messages: [{ value: JSON.stringify(eventData) }],
    });
    Logger.info(`Published 'due.created' event for Due ID: ${eventData.due_id}`);
  } catch (error) {
    Logger.error("Failed to publish due.created event:", error);
  }
}

export async function publishDuePaidEvent(eventData: DuePaidEvent): Promise<void> {
  try {
    await producer.send({
      topic: "due.paid",
      messages: [{ value: JSON.stringify(eventData) }],
    });
    Logger.info(`Published 'due.paid' event for Due ID: ${eventData.due_id} -> Loan ID: ${eventData.loan_id}`);
  } catch (error) {
    Logger.error("Failed to publish due.paid event:", error);
    throw error;
  }
}