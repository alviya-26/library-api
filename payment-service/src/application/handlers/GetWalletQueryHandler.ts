import { GetWalletQuery } from '../queries/GetWalletQuery.js';
import { IWalletRepository } from '../../domain/repositories/IWalletRepository.js';

export class GetWalletQueryHandler {
  constructor(private readonly walletRepo: IWalletRepository) {}

  async execute(query: GetWalletQuery): Promise<any> {
    const wallet = await this.walletRepo.findByUserId(query.userId);
    
    if (!wallet) {
      throw new Error('Wallet not found');
    }

    // Map domain entity to a Read DTO
    return {
      walletId: wallet.id,
      userId: wallet.userId,
      balance: wallet.balance,
      status: wallet.status,
      updatedAt: wallet.dateOfLastUpdate
    };
  }
}