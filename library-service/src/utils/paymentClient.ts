import { Logger } from "./Logger.ts";

const PAYMENT_SERVICE_URL = process.env.PAYMENT_SERVICE_URL || "http://localhost:3001";

export async function processDuePaymentInPaymentService(
  dueId: string,
  userToken: string
): Promise<any> {
  try {
    const response = await fetch(`${PAYMENT_SERVICE_URL}/payments/pay/${dueId}`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: userToken, // Pass along JWT token for authorization
      },
    });

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.message || "Failed to process payment in Payment Service.");
    }

    return data;
  } catch (error: any) {
    Logger.error(`Error calling Payment Service for due_id ${dueId}:`, error);
    throw error;
  }
}