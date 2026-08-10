import { Repository, EntityManager } from 'typeorm';
import { Wallet, WalletStatus } from '../../../domain/entities/Wallet.js';
import { IWalletRepository } from '../../../domain/repositories/IWalletRepository.js';
import { WalletModel } from '../entities/WalletModel.js';

export class WalletRepository implements IWalletRepository {
  constructor(private readonly repo: Repository<WalletModel>) {}

  async findById(id: string): Promise<Wallet | null> {
    const model = await this.repo.findOne({ where: { id } });
    if (!model) return null;
    return this.mapToDomain(model);
  }

  async save(wallet: Wallet, manager?: EntityManager): Promise<void> {
    const model = this.mapToModel(wallet);
    const repoToUse = manager ? manager.getRepository(WalletModel) : this.repo;
    await repoToUse.save(model);
  }

  // Mappers isolate TypeORM from the Domain
  private mapToDomain(model: WalletModel): Wallet {
    return new Wallet(model.id, model.user_id, Number(model.balance), model.status as WalletStatus, model.created_at, model.updated_at, model.version);
  }

  private mapToModel(domain: Wallet): WalletModel {
    const model = new WalletModel();
    model.id = domain.id;
    model.user_id = domain.userId;
    model.balance = domain.balance;
    model.status = domain.status;
    model.version = domain.version;
    return model;
  }
}