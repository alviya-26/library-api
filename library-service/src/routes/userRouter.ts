import { Router } from "express";
import { UserController } from "../controllers/UserController.ts";
import { authenticateToken } from "../middlewares/authMiddleware.ts";
import { authorizeRoles } from "../middlewares/authorizeRoles.ts";


const router = Router();
const userController = new UserController();

router.get('/', authenticateToken, authorizeRoles('Admin'), userController.getUsers.bind(userController));
router.get('/:email', authenticateToken, authorizeRoles('Admin'), userController.findUser.bind(userController));
router.delete('/:id', authenticateToken, authorizeRoles('Admin'), userController.deleteUser.bind(userController));


export default router;