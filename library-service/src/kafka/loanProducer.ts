import { Logger } from "../utils/Logger.ts"
import { producer } from "../config/kafka.ts";
import type { LoanOverdueEvent, DuePaymentEvent } from "../types/kafkaEvents.ts"

export async function publishLoanOverdueEvent( eventData: LoanOverdueEvent ) {
  try {
    await producer.send({
      topic: "loan.overdue",
      messages: [{ value: JSON.stringify(eventData) }],
    });
    console.log(` Published 'loan.overdue' for Loan ID: ${eventData.loan_id}`);
  } catch (error) {
    console.error("Failed to publish loan.overdue event:", error);
  }
}

export async function publishDuePaymentEvent( eventData: DuePaymentEvent ) {
  try{
    await producer.send({
      topic: "due.payment",
      messages: [{ value: JSON.stringify(eventData) }]
    });

    Logger.info(`Published 'due.payment' for Due ID: ${ eventData.due_id}`);
  }catch (error) {
    Logger.error("Failed to publish due.payment event:", error);
  }
}