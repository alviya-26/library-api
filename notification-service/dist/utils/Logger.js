// src/utils/Logger.ts
export class Logger {
    static formatMessage(level, message) {
        const timestamp = new Date().toISOString();
        return `[${level}] [${timestamp}] ${message}`;
    }
    static info(message, ...optionalParams) {
        console.log(this.formatMessage("INFO", message), ...optionalParams);
    }
    static warn(message, ...optionalParams) {
        console.warn(this.formatMessage("WARN", message), ...optionalParams);
    }
    static error(message, ...optionalParams) {
        console.error(this.formatMessage("ERROR", message), ...optionalParams);
    }
    static debug(message, ...optionalParams) {
        if (process.env.NODE_ENV !== "production") {
            console.debug(this.formatMessage("DEBUG", message), ...optionalParams);
        }
    }
}
