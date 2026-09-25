import nodemailer from "nodemailer";
import { Logger } from "../utils/Logger.js";
export class EmailService {
    transporter;
    constructor() {
        this.transporter = nodemailer.createTransport({
            host: process.env.SMTP_HOST || "smtp.mailtrap.io",
            port: Number(process.env.SMTP_PORT) || 2525, // 2525 for mailtrap testing
            auth: {
                user: process.env.SMTP_USER || "",
                pass: process.env.SMTP_PASS || "",
            },
        });
    }
    /**
     * Checks if an email address belongs to a mock domain like @example.com
     */
    isMockEmail(email) {
        return email.endsWith("@example.com") || email.endsWith("@test.com");
    }
    async sendEmail(to, subject, body) {
        Logger.info(`[E-MAIL] Send requested`, { to, subject });
        try {
            // If SMTP credentials aren't set in dev, log to console
            if (!process.env.SMTP_USER) { // i need it to check if the mail id is mock or original!!!!!!! :(
                Logger.warn(`[MOCK EMAIL] SMTP_USER is missing in .env. Outputting to console:`);
                Logger.info(`[MOCK EMAIL SENT]`, { to, subject });
                return;
            }
            // If the destination email is a mock domain, do not dispatch via SMTP
            if (this.isMockEmail(to)) {
                Logger.info(`[MOCK EMAIL DETECTED] Skipping SMTP for dummy address: ${to}`);
                return;
            }
            await this.transporter.sendMail({
                from: '"Library System" <no-reply@library.com>',
                to,
                subject,
                text: body,
            });
            Logger.info(`[E-MAIL SEND] Real email delivered to ${to}`);
            return true;
        }
        catch (error) {
            Logger.error("[E-MAIL ERROR] Email delivery failed", { to, subject, error });
            return false; // 👈 Return false on failure
        }
    }
}
