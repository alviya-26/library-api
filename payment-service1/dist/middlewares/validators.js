import { isUUID } from "class-validator";
import { sendError } from "../utils/response.js";
export const validateUUIDParam = (paramName) => {
    return (req, res, next) => {
        const value = req.params[paramName];
        if (!value || !isUUID(value)) {
            return sendError(res, `Invalid UUID provided for parameter: ${paramName}`);
        }
        next();
    };
};
export const validatePositiveAmount = (req, res, next) => {
    const { amount } = req.body;
    if (amount === undefined || typeof amount !== "number" || amount <= 0) {
        return sendError(res, "Amount must be a positive number");
    }
    next();
};
