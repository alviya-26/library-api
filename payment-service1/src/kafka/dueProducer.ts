import { producer } from "../config/kafka.js";
import { DueCreatedEvent, DuePaidEvent } from "../types/kafkaEvents.js";
import {Logger} from "../utils/Logger.js";
import { publishWithRetry } from "../utils/kafkaRetry.js";

export async function publishDueCreatedEvent(eventData: DueCreatedEvent): Promise<void> {
  await publishWithRetry(() => producer.send({
      topic: "due.created",
      messages: [{ value: JSON.stringify(eventData) }],
    }), "due.created");
  Logger.info(`Published 'due.created' event for Due ID: ${eventData.due_id}`);
}

export async function publishDuePaidEvent(eventData: DuePaidEvent): Promise<void> {
  await publishWithRetry(() => producer.send({
      topic: "due.paid",
      messages: [{ value: JSON.stringify(eventData) }],
    }), "due.paid");
  Logger.info(`Published 'due.paid' event for Due ID: ${eventData.due_id} -> Loan ID: ${eventData.loan_id}`);
}