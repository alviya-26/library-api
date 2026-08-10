import { Request, Response } from "express";
import { DueService } from "../services/DueService.js";
import { DueStatus } from "../entities/Due.js";
import { sendSuccess, sendError } from "../utils/response.js";
import { Logger } from "../utils/Logger.js";

export class DueController {
  private dueService = new DueService();

  // Parsing the id to integer
  private async withParsedId( req: Request, res: Response, handler: (id: number) => Promise<any> ): Promise<any> {
    const { id } = req.params;

    if (!id) {
      return res.status(400).json({ success: false, error: 'ID parameter is required' });
    }

    const intId = parseInt(id.toString(), 10);
    if (isNaN(intId)) {
      return res.status(400).json({ success: false, error: 'Invalid ID format' });
    }

    // Execute the actual business function with the clean numeric ID
    return handler(intId);
  }

  // public async createDue(req: Request, res: Response) {
  //   try {
  //     const due = await this.dueService.createDue(req.body);
  //     return sendSuccess(res, "Due created successfully", due, 201);
  //   } catch (error: any) {
  //     return sendError(res, error.message);
  //   }
  // };

  public getAllDues = async (req: Request, res: Response) => {
    try {
      const dues = await this.dueService.getDuesAll();
      return sendSuccess(res, "Dues retrieved successfully", dues);
    } catch (error: any) {
      return sendError(res, error.message);
    }
  };

  public getDueById = async (req: Request, res: Response) => {
    try {
      const { id } = req.params;

      if (!id) {
        return res.status(400).json({ success: false, error: 'ID parameter is required' });
      }

      const dues = await this.dueService.getDueById(id);
      return sendSuccess(res, "Due is retrieved successfully", dues);
    } catch (error: any) {
      return sendError(res, error.message, [], 404);
    }
  };

  public getDuesByUserId = async (req: Request, res: Response) => {
    try {
      return await this.withParsedId(req, res, async (id) => {
        const dues = await this.dueService.getDuesByUserId(id);
        return sendSuccess(res, "User dues retrieved successfully", dues);
      });
    } catch (error: any) {
      return sendError(res, error.message);
    }
  };

  public getDuesByLoanId = async (req: Request, res: Response) => {
    try {
      return await this.withParsedId(req, res, async (id) => {
        const dues = await this.dueService.getDuesByLoanId(id);
        return sendSuccess(res, "Loan dues retrieved successfully", dues);
      });
    } catch (error: any) {
      return sendError(res, error.message);
    }
  };

  public getDuesByStatus = async (req: Request, res: Response) => {
    try {
      const dues = await this.dueService.getDuesByStatus(req.params.status as DueStatus);
      return sendSuccess(res, "Dues by status retrieved successfully", dues);
    } catch (error: any) {
      return sendError(res, error.message);
    }
  };

  public updateDue = async (req: Request, res: Response) => {
    try {

      const { id } = req.params;

      if (!id) {
        return res.status(400).json({ success: false, error: 'ID parameter is required' });
      }
      const due = await this.dueService.updateDue(id, req.body);
      return sendSuccess(res, "Due updated successfully", due);
    } catch (error: any) {
      return sendError(res, error.message);
    }
  };

  // public markPaid = async (req: Request, res: Response) => {
  //   try {
  //     const { due_id, user_id } = req.params;
  //     // Convert string parameter from URL route to number
  //     const numericUserId = Number(user_id);

  //     if (!due_id || isNaN(numericUserId)) {
  //       return sendError(res, "Invalid due_id or user_id provided", [], 400);
  //     }

  //     const due = await this.dueService.markAsPaid(due_id, numericUserId);
  //     return sendSuccess(res, "Due marked as PAID", due);

  //   } catch (error: any) {
  //     return sendError(res, error.message);
  //   }
  // };

  public markError = async (req: Request, res: Response) => {
    try {
      const { id } = req.params;

      if (!id) {
        return res.status(400).json({ success: false, error: 'ID parameter is required' });
      }
      
      const due = await this.dueService.markAsError(id);
      return sendSuccess(res, "Due marked as ERROR", due);
    } catch (error: any) {
      return sendError(res, error.message);
    }
  };
 }