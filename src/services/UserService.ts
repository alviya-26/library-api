import { AppDataSource } from "../data-source.ts";
import { User } from "../entities/User.ts";
import { Logger } from "../utils/Logger.ts";

export class UserService {

  private userRepository = AppDataSource.getRepository(User);

  // Find a user by id
  public async findUserById(userId: number): Promise<User> {
    Logger.info(`UserService: Finding a user by id`, { userId });
    const user = await this.userRepository.findOne({
      where: { user_id: userId },
      select: { user_id: true, user_email: true, role: true },
      relations: { role: true }
    });

    if (!user) {
      throw new Error("User not found");
    }
    return user;
  }

  // Delete an existing user by ID
  public async deleteUserById(userId: number): Promise<void> {
    Logger.info(`UserService: Attempting to delete user ID ${userId}`);


    const result = await this.userRepository.delete(userId);
    
    if (result.affected === 0) {
      throw new Error("User not found");
    }
  }

  // Show all users (excluding passwords)
  public async getAllUsers(): Promise<User[]> {
    Logger.info("UserService: Fetching all users");
    return await this.userRepository.find({
      select: { user_id: true, user_email: true, role: true}, // Strictly prevent password hashes from leaking
      relations: { role: true }
    });
  }

  // Search for a user by email
  public async findUserByEmail(email: string): Promise<User> {
    Logger.info(`UserService: Searching for user by email`, { email });
    const user = await this.userRepository.findOne({
      where: { user_email: email },
      select: { user_id: true, user_email: true, role: true },
      relations: { role: true }
    });

    if (!user) {
      throw new Error("User not found");
    }
    return user;
  }

}