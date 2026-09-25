import { WalletService } from "../services/WalletService.js";
import { sendSuccess, sendError } from "../utils/response.js";
import { Logger } from "../utils/Logger.js";
export class WalletController {
    walletService = new WalletService();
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
    createWallet = async (req, res) => {
        try {
            return await this.withParsedId(req, res, async (id) => {
                const wallet = await this.walletService.createWallet(id);
                return sendSuccess(res, "Wallet created successfully", wallet, 201);
            });
        }
        catch (error) {
            Logger.error("WalletController: Failed to create wallet", error);
            return sendError(res, error.message);
        }
    };
    getWalletById = async (req, res) => {
        try {
            return await this.withParsedId(req, res, async (id) => {
                const wallet = await this.walletService.getWalletById(id);
                return sendSuccess(res, "Wallet retrieved successfully", wallet);
            });
        }
        catch (error) {
            Logger.error("WalletController: Failed to retrieve wallet", error);
            return sendError(res, error.message, [], 404);
        }
    };
    getWalletByUserId = async (req, res) => {
        try {
            return await this.withParsedId(req, res, async (id) => {
                const wallet = await this.walletService.getWalletByUserId(id);
                return sendSuccess(res, "Wallet retrieved successfully", wallet);
            });
        }
        catch (error) {
            Logger.error("WalletController: Failed to retrieve user wallet", error);
            return sendError(res, error.message, [], 404);
        }
    };
    getAllWallets = async (req, res) => {
        try {
            const wallets = await this.walletService.getAllWallets();
            return sendSuccess(res, "Wallets retrieved successfully", wallets);
        }
        catch (error) {
            Logger.error("WalletController: Failed to retrieve wallets", error);
            return sendError(res, error.message);
        }
    };
    creditWallet = async (req, res) => {
        try {
            return await this.withParsedId(req, res, async (id) => {
                const wallet = await this.walletService.creditWallet(id, req.body.amount);
                return sendSuccess(res, "Wallet credited successfully", wallet);
            });
        }
        catch (error) {
            Logger.error("WalletController: Failed to credit wallet", error);
            return sendError(res, error.message);
        }
    };
    debitWallet = async (req, res) => {
        try {
            return await this.withParsedId(req, res, async (id) => {
                const wallet = await this.walletService.debitWallet(id, req.body.amount);
                return sendSuccess(res, "Wallet debited successfully", wallet);
            });
        }
        catch (error) {
            Logger.error("WalletController: Failed to debit wallet", error);
            return sendError(res, error.message);
        }
    };
    getWalletBalance = async (req, res) => {
        try {
            return await this.withParsedId(req, res, async (id) => {
                const wallet = await this.walletService.getWalletById(id);
                return sendSuccess(res, "Balance retrieved successfully", { balance: wallet.balance });
            });
        }
        catch (error) {
            Logger.error("WalletController: Failed to retrieve wallet balance", error);
            return sendError(res, error.message, [], 404);
        }
    };
    updateWallet = async (req, res) => {
        try {
            return await this.withParsedId(req, res, async (id) => {
                const wallet = await this.walletService.updateWallet(id, req.body);
                return sendSuccess(res, "Wallet updated successfully", wallet);
            });
        }
        catch (error) {
            Logger.error("WalletController: Failed to update wallet", error);
            return sendError(res, error.message);
        }
    };
    deleteWallet = async (req, res) => {
        try {
            return await this.withParsedId(req, res, async (id) => {
                await this.walletService.softDeleteWallet(id);
                return sendSuccess(res, "Wallet soft deleted successfully");
            });
        }
        catch (error) {
            Logger.error("WalletController: Failed to delete wallet", error);
            return sendError(res, error.message);
        }
    };
}
