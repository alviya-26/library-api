import { Router } from "express";
import { WalletController } from "../controllers/WalletController.js";
import { validateUUIDParam, validatePositiveAmount } from "../middlewares/validators.js";

const router = Router();
const controller = new WalletController();

router.post("/", controller.createWallet);
router.get("/", controller.getAllWallets);
router.get("/:id", validateUUIDParam("id"), controller.getWalletById);
router.get("/user/:userId", validateUUIDParam("userId"), controller.getWalletByUserId);

router.put("/:id", validateUUIDParam("id"), controller.updateWallet);
router.delete("/:id", validateUUIDParam("id"), controller.deleteWallet);

router.patch("/:id/credit", validateUUIDParam("id"), validatePositiveAmount, controller.creditWallet);
router.patch("/:id/debit", validateUUIDParam("id"), validatePositiveAmount, controller.debitWallet);
router.get("/:id/balance", validateUUIDParam("id"), controller.getWalletBalance);

export default router;