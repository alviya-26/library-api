import { Logger } from "../utils/Logger.ts"
import { producer } from "../config/kafka.ts";
import type { LoanOverdueEvent, DuePaymentEvent } from "../types/kafkaEvents.ts"
import { publishWithRetry } from "../utils/kafkaRetry.ts";

export async function publishLoanOverdueEvent( eventData: LoanOverdueEvent ) {
  const topic = "loan.overdue";
  await publishWithRetry(() => producer.send({
      topic: topic,
      messages: [{ value: JSON.stringify(eventData) }],
    }), "loan.overdue");
  Logger.info(`[KAFKA] Published 'loan.overdue' for Loan ID: ${eventData.loan_id}`);
}

export async function publishDuePaymentEvent( eventData: DuePaymentEvent ) {
    const topic = "due.payment";
  await publishWithRetry(() => producer.send({
      topic: topic,
      messages: [{ 
        value: JSON.stringify(eventData) 
      }]
    }), "due.payment");
  Logger.info(`[KAFKA] Published 'due.payment' for Due ID: ${eventData.due_id}`);
}