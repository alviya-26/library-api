import { Request, Response } from "express";
import { WalletService } from "../services/WalletService.js";
import { sendSuccess, sendError } from "../utils/response.js";
import { Logger } from "../utils/Logger.js";

export class WalletController {
  private walletService = new WalletService();

  private async withParsedId( req: Request, res: Response, handler: (id: number) => Promise<any> ): Promise<any> {
    const { id } = req.params;

    if (!id) {
      Logger.warn("WalletController: Request rejected because ID is missing");
      return res.status(400).json({ success: false, error: 'ID parameter is required' });
    }

    const intId = parseInt(id.toString(), 10);
    if (isNaN(intId)) {
      Logger.warn("WalletController: Request rejected because ID is invalid", { id });
      return res.status(400).json({ success: false, error: 'Invalid ID format' });
    }

    // Execute the actual business function with the clean numeric ID
    return handler(intId);
  }

  public createWallet = async (req: Request, res: Response) => {
    Logger.info("WalletController: POST /wallets/:id triggered", { user_id: req.params.id });
    try {
      return await this.withParsedId(req, res, async (id) => {
        const wallet = await this.walletService.createWallet(id);
        Logger.info("WalletController: Wallet created", { wallet_id: wallet.wallet_id, user_id: id });
        return sendSuccess(res, "Wallet created successfully", wallet, 201);
      });
    } catch (error: any) {
      Logger.error("WalletController: Failed to create wallet", error);
      return sendError(res, error.message);
    }
  };

  public getWalletById = async (req: Request, res: Response) => {
    Logger.info("WalletController: GET /wallets/:id triggered", { wallet_id: req.params.id });
    try {
      return await this.withParsedId(req, res, async (id) => {
        const wallet = await this.walletService.getWalletById(id);
        Logger.info("WalletController: Wallet retrieved", { wallet_id: id });
        return sendSuccess(res, "Wallet retrieved successfully", wallet);
      });
    } catch (error: any) {
      Logger.error("WalletController: Failed to retrieve wallet", error);
      return sendError(res, error.message, [], 404);
    }
  };

  public getWalletByUserId = async (req: Request, res: Response) => {
    Logger.info("WalletController: GET wallet by user triggered", { user_id: req.params.id });
    try {
      return await this.withParsedId(req, res, async (id) => {
        const wallet = await this.walletService.getWalletByUserId(id);
        Logger.info("WalletController: User wallet retrieved", { user_id: id, wallet_id: wallet.wallet_id });
        return sendSuccess(res, "Wallet retrieved successfully", wallet);
      });
    } catch (error: any) {
      Logger.error("WalletController: Failed to retrieve user wallet", error);
      return sendError(res, error.message, [], 404);
    }
  };

  public getAllWallets = async (req: Request, res: Response) => {
    Logger.info("WalletController: GET /wallets triggered");
    try {
      const wallets = await this.walletService.getAllWallets();
      Logger.info("WalletController: Wallets retrieved", { count: wallets.length });
      return sendSuccess(res, "Wallets retrieved successfully", wallets);
    } catch (error: any) {
      Logger.error("WalletController: Failed to retrieve wallets", error);
      return sendError(res, error.message);
    }
  };

  public creditWallet = async (req: Request, res: Response) => {
    Logger.info("WalletController: Credit wallet triggered", { wallet_id: req.params.id, amount: req.body.amount });
    try {
      return await this.withParsedId(req, res, async (id) => {
      const wallet = await this.walletService.creditWallet(id, req.body.amount);
      Logger.info("WalletController: Wallet credited", { wallet_id: id, balance: wallet.balance });
      return sendSuccess(res, "Wallet credited successfully", wallet);
      });
    } catch (error: any) {
      Logger.error("WalletController: Failed to credit wallet", error);
      return sendError(res, error.message);
    }
  };

  public debitWallet = async (req: Request, res: Response) => {
    Logger.info("WalletController: Debit wallet triggered", { wallet_id: req.params.id, amount: req.body.amount });
    try {
      return await this.withParsedId(req, res, async (id) => {
        const wallet = await this.walletService.debitWallet(id, req.body.amount);
        Logger.info("WalletController: Wallet debited", { wallet_id: id, balance: wallet.balance });
        return sendSuccess(res, "Wallet debited successfully", wallet);
      });
    } catch (error: any) {
      Logger.error("WalletController: Failed to debit wallet", error);
      return sendError(res, error.message);
    }
  };

  public getWalletBalance = async (req: Request, res: Response) => {
    Logger.info("WalletController: Get wallet balance triggered", { wallet_id: req.params.id });
    try {
      return await this.withParsedId(req, res, async (id) => {
        const wallet = await this.walletService.getWalletById(id);
        return sendSuccess(res, "Balance retrieved successfully", { balance: wallet.balance });
      });
    } catch (error: any) {
      Logger.error("WalletController: Failed to retrieve wallet balance", error);
      return sendError(res, error.message, [], 404);
    }
  };

  public updateWallet = async (req: Request, res: Response) => {
    Logger.info("WalletController: Update wallet triggered", { wallet_id: req.params.id });
    try {
      return await this.withParsedId(req, res, async (id) => {
        const wallet = await this.walletService.updateWallet(id, req.body);
        Logger.info("WalletController: Wallet updated", { wallet_id: id });
        return sendSuccess(res, "Wallet updated successfully", wallet);
      });
    } catch (error: any) {
      Logger.error("WalletController: Failed to update wallet", error);
      return sendError(res, error.message);
    }
  };

  public deleteWallet = async (req: Request, res: Response) => {
    Logger.info("WalletController: Delete wallet triggered", { wallet_id: req.params.id });
    try {
      return await this.withParsedId(req, res, async (id) => {
        await this.walletService.softDeleteWallet(id);
        Logger.info("WalletController: Wallet deleted", { wallet_id: id });
        return sendSuccess(res, "Wallet soft deleted successfully");
      });
    } catch (error: any) {
      Logger.error("WalletController: Failed to delete wallet", error);
      return sendError(res, error.message);
    }
  };
}