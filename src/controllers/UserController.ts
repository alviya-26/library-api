import type { Request, Response, NextFunction } from "express";
import { UserService } from "../services/UserService.ts";
import { Logger } from "../utils/Logger.ts";

export class UserController {
  private userService = new UserService();

  // Delete User
  public deleteUser = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    Logger.info("UserController: DELETE /users/:id triggered");
    try {
      const id = req.params.id;

    if (!id) {
      res.status(400).json({ success: false, error: 'User ID parameter is required' });
      return ;
    }

    const userId = parseInt(id.toString(), 10);
    if (isNaN(userId)) {
      res.status(400).json({ error: 'Invalid ID format' });
      return ;
    }

    const user = await this.userService.findUserById(userId);
    if (!user) {
      res.status(404).json({ error: 'User not found' });
      return ;
    }

    if (String(user.role.role_name) !== 'User') {
      res.status(400).json({ error: 'Can only delete User' });
      return ;
    }

      await this.userService.deleteUserById(userId);
      res.status(200).json({ success: true, message: "User deleted successfully" });
    } catch (error: any) {
      Logger.error("UserController: Error deleting user", { error: error.message });
      if (error.message === "User not found") {
        res.status(404).json({ error: error.message });
        return;
      }
      next(error);
    }
  };

  // Get All Users
  public getUsers = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    Logger.info("UserController: GET /users triggered");
    try {
      const users = await this.userService.getAllUsers();
      res.status(200).json({ success: true, data: users });
    } catch (error) {
      Logger.error("UserController: Error fetching all users", { error });
      next(error);
    }
  };

  // Search User by Email
  public findUser = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    Logger.info("UserController: GET /users/search triggered");
    try {
      const email = req.params.email as string;
      if (!email) {
        res.status(400).json({ error: "Email parameter is required" });
        return;
      }

      const user = await this.userService.findUserByEmail(email);
      res.status(200).json({ success: true, data: user });
    } catch (error: any) {
      Logger.error("UserController: Error searching for user", { error: error.message });
      if (error.message === "User not found") {
        res.status(404).json({ error: error.message });
        return;
      }
      next(error);
    }
  };
}