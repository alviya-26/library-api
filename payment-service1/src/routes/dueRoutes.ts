import { Router } from "express";
import { DueController } from "../controllers/DueController.js";
import { validateUUIDParam } from "../middlewares/validators.js";

const router = Router();
const controller = new DueController();

// router.post("/", controller.createDue); // done by another service through kafka
router.get("/", controller.getAllDues);
router.get("/:id", validateUUIDParam("id"), controller.getDueById);
router.put("/:id", validateUUIDParam("id"), controller.updateDue);

router.get("/user/:userId", validateUUIDParam("userId"), controller.getDuesByUserId);
router.get("/loan/:loanId", validateUUIDParam("loanId"), controller.getDuesByLoanId);
router.get("/status/:status", controller.getDuesByStatus);

// router.patch("/:id/pay", validateUUIDParam("id"), controller.markPaid); // done by another service through kafka
router.patch("/:id/error", validateUUIDParam("id"), controller.markError);

export default router;