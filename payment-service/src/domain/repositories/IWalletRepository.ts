import { Wallet } from '../entities/Wallet.js';

export interface IWalletRepository {
  findById(id: string): Promise<Wallet | null>;
  findByUserId(userId: string): Promise<Wallet | null>;
  save(wallet: Wallet, transactionManager?: any): Promise<void>;
}