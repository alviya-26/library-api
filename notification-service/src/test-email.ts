import dotenv from "dotenv";
dotenv.config();

import { EmailService } from "./services/EmailService.js";

const emailService = new EmailService();

async function runTest() {
    
  console.log("Sending test email...");
  const success = await emailService.sendEmail(
    "bimal.benoy@gadgeon.com", // Replace with real recipient email
    "Test Email from Notification Service",
    `
It Works!
Gmail SMTP is working correctly via Nodemailer.

`
  );
if (success) {
    console.log("Result: Sent successfully! Check your inbox.");
  } else {
    console.log("Result: Failed to send email. Check the error log above.");
  }
}

runTest();