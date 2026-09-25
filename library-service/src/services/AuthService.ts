import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { AppDataSource } from "../data-source.ts";
import { User } from "../entities/User.ts";
import { Role } from "../entities/Role.ts";
import { Logger } from '../utils/Logger.ts';
import type { IRegisterInput, ILoginInput, IAuthResponse, IDiffRegisterInput } from "../interfaces/auth.interface.ts";
import { JWT_SECRET } from "../middlewares/authMiddleware.ts";


export class AuthService {

    private userRepository = AppDataSource.getRepository(User);

    // POST: Register User
    public async registerUser(input: IRegisterInput): Promise<void> {
        Logger.debug("AuthService: Registering a new user account", { email: input.email });

        const existingUser = await this.userRepository.findOneBy({ user_email: input.email });
        if (existingUser) {
            Logger.warn("AuthService: Registration rejected because user already exists", { email: input.email });
            throw new Error("User already exists");
        }

        const hashedPassword = await bcrypt.hash(input.password, 10); // hash(keyword, salt);

        // Using .create() + .save() handles relation assignments more reliably than .insert()
        const newUser = this.userRepository.create({
            user_email: input.email,
            password: hashedPassword,
            role: { role_id: 2 } as Role // Default role setup
        });

        await this.userRepository.save(newUser);
        Logger.info("AuthService: User account persisted", { email: input.email, user_id: newUser.user_id });
    }

    // POST: Register Non-User
    public async registerNonUser(input: IDiffRegisterInput): Promise<void> {
        Logger.debug("AuthService: Registering a new account", { email: input.email });

        const existingUser = await this.userRepository.findOneBy({ user_email: input.email });
        if (existingUser) {
            Logger.warn("AuthService: Non-user registration rejected because account already exists", { email: input.email });
            throw new Error("Account already exists");
        }

        const hashedPassword = await bcrypt.hash(input.password, 10); // hash(keyword, salt);

        // Using .create() + .save() handles relation assignments more reliably than .insert()
        const newUser = this.userRepository.create({
            user_email: input.email,
            password: hashedPassword,
            role: { role_id: input.id } as Role// Default role setup
        });

        await this.userRepository.save(newUser);
        Logger.info("AuthService: Non-user account persisted", { email: input.email, user_id: newUser.user_id, role_id: input.id });
    }

    // POST: Login User
    public async loginUser(input: ILoginInput): Promise<IAuthResponse> {
        Logger.debug("AuthService: Authenticating user login credentials", { email: input.email });

        const user = await this.userRepository.findOne({
            where: { user_email: input.email },
            relations: { role: true },
        });

        if (!user) {
            Logger.warn("AuthService: Login rejected because user was not found", { email: input.email });
            throw new Error("User not found");
        }

        const validPassword = await bcrypt.compare(input.password, user.password);
        if (!validPassword) {
            Logger.warn("AuthService: Login rejected because credentials are invalid", { email: input.email });
            throw new Error("Invalid credentials");
        }

        if (!user.role) {
            Logger.warn("AuthService: Login rejected because user has no role", { user_id: user.user_id });
            throw new Error("User has no role assigned");
        }

        const token = jwt.sign(
            {
            id: user.user_id,
            email: user.user_email,
            role: { role_name: user.role.role_name },
            },
            JWT_SECRET,
            { expiresIn: "1h" }
        );

        Logger.info("AuthService: Login token created", { user_id: user.user_id, role: user.role.role_name });
        return { token }; // Returns the JWT token generated
    }
}