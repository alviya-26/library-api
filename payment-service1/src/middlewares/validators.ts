import { Request, Response, NextFunction } from "express";
import { isUUID } from "class-validator";
import { sendError } from "../utils/response.js";

export const validateUUIDParam = (paramName: string) => {
  return (req: Request, res: Response, next: NextFunction) => {
    const value = req.params[paramName];
    if (!value || !isUUID(value)) {
      return sendError(res, `Invalid UUID provided for parameter: ${paramName}`);
    }
    next();
  };
};

export const validatePositiveAmount = (req: Request, res: Response, next: NextFunction) => {
  const { amount } = req.body;
  if (amount === undefined || typeof amount !== "number" || amount <= 0) {
    return sendError(res, "Amount must be a positive number");
  }
  next();
};