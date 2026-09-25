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
        const { due_id, user_id, user_email, amount } = payload;
        Logger.info(`NotificationService: Due-created event received`, { due_id, user_id, amount });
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
    async handleDuePaid(payload) {
        const { due_id, user_id, amount, user_email } = payload;
        Logger.info(`NotificationService: Due-paid event received`, { due_id, user_id, amount });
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
    async dispatchAndLogNotification(params) {
        let status = NotificationStatus.SENT;
        let errorMessage = undefined;
        try {
            const delivered = await this.emailService.sendEmail(params.recipientEmail, params.subject, params.messageBody);
            if (delivered === false) {
                status = NotificationStatus.FAILED;
                errorMessage = "Email service reported delivery failure";
                Logger.warn(`NotificationService: Email delivery failed without throwing`, { user_id: params.userId, type: params.type });
            }
            else {
                Logger.info(`NotificationService: Email dispatched`, { user_id: params.userId, type: params.type });
            }
        }
        catch (err) {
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
        Logger.info(`Notification record saved to DB [ID: ${record.id} | Status: ${status}]`);
    }
    getAllNotifications = async (req, res, next) => {
        Logger.info("UserController: GET /users triggered");
        try {
            const notifications = await this.notificationRepo.find();
            Logger.info("NotificationService: Successfully fetched notifications", { count: notifications.length });
            res.status(200).json({ success: true, data: notifications });
        }
        catch (error) {
            Logger.error("NotificationService: Error fetching all notifications", { error });
            next(error);
        }
    };
}
