import { AppDataSource } from "../data-source.js";
import { Notification, NotificationStatus, NotificationType } from "../entities/Notification.js";
import { EmailService } from "./EmailService.js";
import { Logger } from "../utils/Logger.js";
export class NotificationService {
    notificationRepo = AppDataSource.getRepository(Notification);
    emailService = new EmailService();
    // Helper to resolve user email (In production, fetch from user DB or pass in event)
    getUserEmail(userId) {
        return `user${userId}@example.com`;
    }
    async handleDueCreated(payload) {
        const { due_id, user_id, amount } = payload;
        const recipientEmail = this.getUserEmail(user_id);
        const subject = "Fine Notice: New Due Created";
        const messageBody = `Hello! A new fine of $${amount} (Due ID: ${due_id}) has been registered to your account. Please pay it at your earliest convenience.`;
        await this.dispatchAndLogNotification({
            userId: user_id,
            type: NotificationType.DUE_CREATED,
            recipientEmail,
            subject,
            messageBody,
        });
    }
    async handleDuePaid(payload) {
        const { due_id, user_id, amount } = payload;
        const recipientEmail = this.getUserEmail(user_id);
        const subject = "Payment Receipt: Fine Paid Successfully";
        const messageBody = `Hello! Thank you. We received your payment of $${amount} for Due ID: ${due_id}. Your loan record is now cleared.`;
        await this.dispatchAndLogNotification({
            userId: user_id,
            type: NotificationType.DUE_PAID,
            recipientEmail,
            subject,
            messageBody,
        });
    }
    async dispatchAndLogNotification(params) {
        let status = NotificationStatus.SENT;
        let errorMessage = undefined;
        try {
            await this.emailService.sendEmail(params.recipientEmail, params.subject, params.messageBody);
        }
        catch (err) {
            status = NotificationStatus.FAILED;
            errorMessage = err?.message || "Failed to send email";
            Logger.error(`❌ Email delivery failed for User ID ${params.userId}:`, err);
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
