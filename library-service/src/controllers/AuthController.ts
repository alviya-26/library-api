import type { Request, Response, NextFunction } from "express";
import { body, validationResult } from 'express-validator';
import { AuthService } from "../services/AuthService.ts";
import { Logger } from '../utils/Logger.ts';
import { RoleService } from "../services/RoleService.ts";

export class AuthController {
	private authService = new AuthService();

  private roleService = new RoleService();

  // Group validation checking configurations
  public static registerRules = [
    body("email")
      .trim()
      .notEmpty().withMessage("Email is required")
      .isEmail().withMessage("Invalid email format")
      .normalizeEmail(),
    body("password")
      .isLength({ min: 5 }).withMessage("Password must be at least 5 characters"),
    // body("id")
    //   .notEmpty().withMessage("Id is required")
  ];

  // POST: Register new user
	public register = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    Logger.info("AuthController: POST /register triggered");
    try {

      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        Logger.warn("AuthController: Registration validation failed", { errors: errors.array() });
        res.status(400).json({ 
          success: false, 
          errors: errors.array().map(err => ({
            field: err.type === 'field' ? err.path : err.type, // just to display path/type and msg
            message: err.msg
          }))
        });
        return;
      }
      const { email, password } = req.body;

      await this.authService.registerUser({ email, password });
      Logger.info(`User successfully registered, email: ${email}`);
      res.status(201).json({ message: "User registered successfully" });
      
    } catch (error: any) {
      Logger.error("AuthController: Registration failure", { error: error.message });
      
      if (error.message === "User already exists") {
        res.status(400).json({ error: error.message });
        return;
      }
      next(error);
    }
  };

  // POST: Create new Non-Users
  public async  createNonUsers(req: Request, res: Response, next: NextFunction): Promise<void> {
    Logger.info("AuthController: POST /registerOther triggered");
    try {

      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        Logger.warn("AuthController: Non-user registration validation failed", { errors: errors.array() });
        res.status(400).json({ 
          success: false, 
          errors: errors.array().map(err => ({
            field: err.type === 'field' ? err.path : err.type, // Just to display path/type and msg
            message: err.msg
          }))
        });
        return;
      }
      const { email, password, id } = req.body;

      // Checks if the role_id is valid/exists
      const roleId = await this.roleService.findRole(id);
      if(!roleId) {
        Logger.warn("AuthController: Non-user registration rejected because role was not found", { role_id: id });
        res.status(400).json({ error: "Given Role Id is not valid" });
        throw new Error("Given Role Id is not valid");
      }

      await this.authService.registerNonUser({ email, password, id });
      res.status(201).json({ message: "Account registered successfully" });
      Logger.info(`User successfully registered, email: ${email}`);

    } catch (error: any) {
      Logger.error("AuthController: Registration failure", { error: error.message });
      next(error);
    }
  }

  // POST: Login an existing User, all types of Users
  public login = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    Logger.info("AuthController: POST /login triggered");
    try {
      const { email, password } = req.body;
      if (!email || !password) {
        Logger.warn("AuthController: Login rejected because credentials are missing", { email });
        res.status(400).json({ error: "Email and password required" });
        return;
      }

      const result = await this.authService.loginUser({ email, password }); // Returns JWT token
      Logger.info("AuthController: Login succeeded", { email });
      res.status(200).json(result);
    } catch (error: any) {
      Logger.error("AuthController: Login identity failure", { error: error.message });

      if (error.message === "User not found") {
        res.status(404).json({ error: error.message });
        return;
      }
      if (error.message === "Invalid credentials") {
        res.status(401).json({ error: error.message });
        return;
      }
      if (error.message === "User has no role assigned") {
        res.status(403).json({ error: error.message });
        return;
      }
      next(error);
    }
  };

}