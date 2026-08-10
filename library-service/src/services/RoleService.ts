import { AppDataSource } from "../data-source.ts";
import { Role } from "../entities/Role.ts";
import { Logger } from '../utils/Logger.ts';
import { ensureDatabaseConnection } from "../utils/dbConnection.ts";

export class RoleService {
  private async resolveRoleRepository() {
    await ensureDatabaseConnection();
    return AppDataSource.getRepository(Role);
  }

  // POST: Create Role
  public async createRole(role_name: string, description: string): Promise<Role> {
    Logger.debug(`RoleService: Creating new role`, { role_name });
    
    const roleRepository = await this.resolveRoleRepository();

    const role = roleRepository.create({ role_name, description });
    return await roleRepository.save(role);
  }

  // GET: All
  public async getRoles(): Promise<Role[]> {
    Logger.debug(`RoleService: Fetching all roles`);
    const roleRepository = await this.resolveRoleRepository();
    return await roleRepository.find();
  }

  // Find Role by ID
  public async findRole(role_id: number): Promise<Role | null> {
    Logger.debug(`RoleService: Finding a role`, { role_id });
    const roleRepository = await this.resolveRoleRepository();
    return await roleRepository.findOneBy({ role_id });
  }

}

