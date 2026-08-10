import { AppDataSource } from "../data-source.js";
import { Notification, NotificationStatus, NotificationType } from "../entities/Notification.js";
import { EmailService } from "./EmailService.js";
import { Logger } from "../utils/Logger.js";

export class NotificationService {
  private notificationRepo = AppDataSource.getRepository(Notification);
  private emailService = new EmailService();

  // Helper to resolve user email (In production, fetch from user DB or pass in event)
  private getUserEmail(userId: number): string {
    return `user${userId}@example.com`;
  }

  async handleDueCreated(payload: { due_id: string; loan_id: number; user_id: number; user_email: string, amount: number }): Promise<void> {
    const { due_id, user_id, user_email, amount } = payload;
    const recipientEmail = user_email || this.getUserEmail(user_id);
    const subject = "Fine Notice: New Due Created";
    const messageBody = `Hello! \nA new fine of $${amount} (Due ID: ${due_id}) has been registered to your account. Please pay it at your earliest convenience.`;

    await this.dispatchAndLogNotification({
      userId: user_id,
      type: NotificationType.DUE_CREATED,
      recipientEmail,
      subject,
      messageBody,
    });
  }

  async handleDuePaid(payload: { due_id: string; loan_id: number; user_id: number; amount: number, user_email: string }): Promise<void> {
    const { due_id, user_id, amount, user_email } = payload;
    const recipientEmail = user_email || this.getUserEmail(user_id);
    const subject = "Payment Receipt: Fine Paid Successfully";
    const messageBody = `Hello!\n Thank you. We received your payment of $${amount} for Due ID: ${due_id}.\n Your loan record is now cleared.`;

    await this.dispatchAndLogNotification({
      userId: user_id,
      type: NotificationType.DUE_PAID,
      recipientEmail,
      subject,
      messageBody,
    });
  }

  private async dispatchAndLogNotification(params: {
    userId: number;
    type: NotificationType;
    recipientEmail: string;
    subject: string;
    messageBody: string;
  }): Promise<void> {
    let status = NotificationStatus.SENT;
    let errorMessage: string | undefined = undefined;

    try {
      await this.emailService.sendEmail(params.recipientEmail, params.subject, params.messageBody);
    } catch (err: any) {
      status = NotificationStatus.FAILED;
      errorMessage = err?.message || "Failed to send email";
      Logger.error(`Email delivery failed for User ID ${params.userId}:`, err);
    }

    // Always log history into DB regardless of delivery success or failure
    const record = this.notificationRepo.create({
      userId: params.userId,
      type: params.type,
      recipientEmail: params.recipientEmail,
      subject: params.subject,
      messageBody: params.messageBody,
      status,
      errorMessage,
    });

    await this.notificationRepo.save(record);
    Logger.info(`💾 Notification record saved to DB [ID: ${record.id} | Status: ${status}]`);
  }
}