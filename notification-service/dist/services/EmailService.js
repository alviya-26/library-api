import nodemailer from "nodemailer";
import { Logger } from "../utils/Logger.js";
export class EmailService {
    transporter;
    constructor() {
        this.transporter = nodemailer.createTransport({
            host: process.env.SMTP_HOST || "smtp.mailtrap.io",
            port: Number(process.env.SMTP_PORT) || 2525,
            auth: {
                user: process.env.SMTP_USER || "",
                pass: process.env.SMTP_PASS || "",
            },
        });
    }
    async sendEmail(to, subject, body) {
        // If SMTP credentials aren't set in dev, log to console
        if (!process.env.SMTP_USER) {
            Logger.info(`📧 [MOCK EMAIL SENT] To: ${to} | Subject: "${subject}" | Body: ${body}`);
            return;
        }
        await this.transporter.sendMail({
            from: '"Library System" <no-reply@library.com>',
            to,
            subject,
            text: body,
        });
        Logger.info(`📧 Real email delivered to ${to}`);
    }
}
