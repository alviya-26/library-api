import dotenv from "dotenv";
dotenv.config();
import { EmailService } from "./services/EmailService.js";
import { Logger } from "./utils/Logger.js";
const emailService = new EmailService();
async function runTest() {
    Logger.info("Sending test email...");
    const success = await emailService.sendEmail("bimal.benoy@gadgeon.com", // Replace with real recipient email
    "Test Email from Notification Service", `
It Works!
Gmail SMTP is working correctly via Nodemailer.

`);
    if (success) {
        Logger.info("Result: Sent successfully! Check your inbox.");
    }
    else {
        Logger.warn("Result: Failed to send email. Check the error log above.");
    }
}
runTest();
