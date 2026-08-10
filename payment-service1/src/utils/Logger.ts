import fs from "fs";
import path from "path";

// Ensure the 'logs' directory exists
const logDir = path.join(process.cwd(), "logs");
if (!fs.existsSync(logDir)) {
  fs.mkdirSync(logDir, { recursive: true });
}

// Create a persistent appendable file stream
const logFilePath = path.join(logDir, "app.log");
const fileStream = fs.createWriteStream(logFilePath, { flags: "a" });

export class Logger {
  private static formatMessage(level: string, message: string): string {
    const timestamp = new Date().toISOString();
    return `[${level}] [${timestamp}] ${message}`;
  }

  private static log(level: "INFO" | "WARN" | "ERROR" | "DEBUG", message: string, ...optionalParams: any[]): void {
    const formattedHeader = this.formatMessage(level, message);
    
    // Stringify objects/errors passed in optionalParams
    const formattedParams = optionalParams.length
      ? " " + optionalParams.map((p) => (p instanceof Error ? p.stack || p.message : typeof p === "object" ? JSON.stringify(p) : p)).join(" ")
      : "";

    const fullLogLine = formattedHeader + formattedParams;

    // 1. Output to Console
    if (level === "ERROR") {
      console.error(fullLogLine);
    } else if (level === "WARN") {
      console.warn(fullLogLine);
    } else {
      console.log(fullLogLine);
    }

    // 2. Append to logs/app.log file
    fileStream.write(fullLogLine + "\n");
  }

  static info(message: string, ...optionalParams: any[]): void {
    this.log("INFO", message, ...optionalParams);
  }

  static warn(message: string, ...optionalParams: any[]): void {
    this.log("WARN", message, ...optionalParams);
  }

  static error(message: string, ...optionalParams: any[]): void {
    this.log("ERROR", message, ...optionalParams);
  }

  static debug(message: string, ...optionalParams: any[]): void {
    if (process.env.NODE_ENV !== "production") {
      this.log("DEBUG", message, ...optionalParams);
    }
  }
}

// export class Logger {
//   public static info(message: string, meta?: any): void {
//     console.log(`[INFO] [${new Date().toISOString()}] ${message}`, meta ? JSON.stringify(meta) : "");
//   }

//   public static debug(message: string, meta?: any): void {
//     console.log(`[DEBUG] [${new Date().toISOString()}] ${message}`, meta ? JSON.stringify(meta) : "");
//   }

//   public static warn(message: string, meta?: any): void {
//     console.warn(`[WARN] [${new Date().toISOString()}] ${message}`, meta ? JSON.stringify(meta) : "");
//   }

//   public static error(message: string, meta?: any): void {
//     console.error(`[ERROR] [${new Date().toISOString()}] ${message}`, meta ? JSON.stringify(meta) : "");
//   }
// }