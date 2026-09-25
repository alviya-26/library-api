import { DueService } from "../services/DueService.js";
import { sendSuccess, sendError } from "../utils/response.js";
import { Logger } from "../utils/Logger.js";
export class DueController {
    dueService = new DueService();
    // Parsing the id to integer
    async withParsedId(req, res, handler) {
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
    getAllDues = async (req, res) => {
        try {
            const dues = await this.dueService.getDuesAll();
            return sendSuccess(res, "Dues retrieved successfully", dues);
        }
        catch (error) {
            Logger.error("DueController: Failed to retrieve dues", error);
            return sendError(res, error.message);
        }
    };
    getDueById = async (req, res) => {
        try {
            const { id } = req.params;
            if (!id) {
                return res.status(400).json({ success: false, error: 'ID parameter is required' });
            }
            const dues = await this.dueService.getDueById(id);
            return sendSuccess(res, "Due is retrieved successfully", dues);
        }
        catch (error) {
            Logger.error("DueController: Failed to retrieve due", error);
            return sendError(res, error.message, [], 404);
        }
    };
    getDuesByUserId = async (req, res) => {
        try {
            return await this.withParsedId(req, res, async (id) => {
                const dues = await this.dueService.getDuesByUserId(id);
                return sendSuccess(res, "User dues retrieved successfully", dues);
            });
        }
        catch (error) {
            Logger.error("DueController: Failed to retrieve user dues", error);
            return sendError(res, error.message);
        }
    };
    getDuesByLoanId = async (req, res) => {
        try {
            return await this.withParsedId(req, res, async (id) => {
                const dues = await this.dueService.getDuesByLoanId(id);
                return sendSuccess(res, "Loan dues retrieved successfully", dues);
            });
        }
        catch (error) {
            Logger.error("DueController: Failed to retrieve loan dues", error);
            return sendError(res, error.message);
        }
    };
    getDuesByStatus = async (req, res) => {
        try {
            const dues = await this.dueService.getDuesByStatus(req.params.status);
            return sendSuccess(res, "Dues by status retrieved successfully", dues);
        }
        catch (error) {
            Logger.error("DueController: Failed to retrieve dues by status", error);
            return sendError(res, error.message);
        }
    };
    updateDue = async (req, res) => {
        try {
            const { id } = req.params;
            if (!id) {
                return res.status(400).json({ success: false, error: 'ID parameter is required' });
            }
            const due = await this.dueService.updateDue(id, req.body);
            return sendSuccess(res, "Due updated successfully", due);
        }
        catch (error) {
            Logger.error("DueController: Failed to update due", error);
            return sendError(res, error.message);
        }
    };
    markPaid = async (req, res) => {
        try {
            const { due_id, user_id } = req.params;
            // Convert string parameter from URL route to number
            const numericUserId = Number(user_id);
            if (!due_id || isNaN(numericUserId)) {
                return sendError(res, "Invalid due_id or user_id provided", [], 400);
            }
            const due = await this.dueService.markAsPaid(due_id, numericUserId);
            return sendSuccess(res, "Due marked as PAID", due);
        }
        catch (error) {
            Logger.error("DueController: Failed to mark due as paid", error);
            return sendError(res, error.message);
        }
    };
    markError = async (req, res) => {
        try {
            const { id } = req.params;
            if (!id) {
                return res.status(400).json({ success: false, error: 'ID parameter is required' });
            }
            const due = await this.dueService.markAsError(id);
            return sendSuccess(res, "Due marked as ERROR", due);
        }
        catch (error) {
            Logger.error("DueController: Failed to mark due as error", error);
            return sendError(res, error.message);
        }
    };
}
