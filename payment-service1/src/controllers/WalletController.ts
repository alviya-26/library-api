import { Request, Response } from "express";
import { WalletService } from "../services/WalletService.js";
import { sendSuccess, sendError } from "../utils/response.js";

export class WalletController {
  private walletService = new WalletService();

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

  public createWallet = async (req: Request, res: Response) => {
    try {
      return await this.withParsedId(req, res, async (id) => {
        const wallet = await this.walletService.createWallet(id);
        return sendSuccess(res, "Wallet created successfully", wallet, 201);
      });
    } catch (error: any) {
      return sendError(res, error.message);
    }
  };

  public getWalletById = async (req: Request, res: Response) => {
    try {
      return await this.withParsedId(req, res, async (id) => {
        const wallet = await this.walletService.getWalletById(id);
        return sendSuccess(res, "Wallet retrieved successfully", wallet);
      });
    } catch (error: any) {
      return sendError(res, error.message, [], 404);
    }
  };

  public getWalletByUserId = async (req: Request, res: Response) => {
    try {
      return await this.withParsedId(req, res, async (id) => {
        const wallet = await this.walletService.getWalletByUserId(id);
        return sendSuccess(res, "Wallet retrieved successfully", wallet);
      });
    } catch (error: any) {
      return sendError(res, error.message, [], 404);
    }
  };

  public getAllWallets = async (req: Request, res: Response) => {
    try {
      const wallets = await this.walletService.getAllWallets();
      return sendSuccess(res, "Wallets retrieved successfully", wallets);
    } catch (error: any) {
      return sendError(res, error.message);
    }
  };

  public creditWallet = async (req: Request, res: Response) => {
    try {
      return await this.withParsedId(req, res, async (id) => {
      const wallet = await this.walletService.creditWallet(id, req.body.amount);
      return sendSuccess(res, "Wallet credited successfully", wallet);
      });
    } catch (error: any) {
      return sendError(res, error.message);
    }
  };

  public debitWallet = async (req: Request, res: Response) => {
    try {
      return await this.withParsedId(req, res, async (id) => {
        const wallet = await this.walletService.debitWallet(id, req.body.amount);
        return sendSuccess(res, "Wallet debited successfully", wallet);
      });
    } catch (error: any) {
      return sendError(res, error.message);
    }
  };

  public getWalletBalance = async (req: Request, res: Response) => {
    try {
      return await this.withParsedId(req, res, async (id) => {
        const wallet = await this.walletService.getWalletById(id);
        return sendSuccess(res, "Balance retrieved successfully", { balance: wallet.balance });
      });
    } catch (error: any) {
      return sendError(res, error.message, [], 404);
    }
  };

  public updateWallet = async (req: Request, res: Response) => {
    try {
      return await this.withParsedId(req, res, async (id) => {
        const wallet = await this.walletService.updateWallet(id, req.body);
        return sendSuccess(res, "Wallet updated successfully", wallet);
      });
    } catch (error: any) {
      return sendError(res, error.message);
    }
  };

  public deleteWallet = async (req: Request, res: Response) => {
    try {
      return await this.withParsedId(req, res, async (id) => {
        await this.walletService.softDeleteWallet(id);
        return sendSuccess(res, "Wallet soft deleted successfully");
      });
    } catch (error: any) {
      return sendError(res, error.message);
    }
  };
}