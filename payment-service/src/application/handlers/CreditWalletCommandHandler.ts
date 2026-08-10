import { CreditWalletCommand } from '../commands/CreditWalletCommand.js';
import { IWalletRepository } from '../../domain/repositories/IWalletRepository.js';
import { IOutboxRepository } from '../../domain/repositories/IOutboxRepository.js';
import { IDatabaseTransaction } from '../../shared/types/IDatabaseTransaction.js';

export class CreditWalletCommandHandler {
  constructor(
    private readonly walletRepo: IWalletRepository,
    private readonly outboxRepo: IOutboxRepository,
    private readonly dbTransaction: IDatabaseTransaction
  ) {}

  async execute(command: CreditWalletCommand): Promise<void> {
    await this.dbTransaction.executeInTransaction(async (manager) => {
      // 1. Fetch aggregate
      const wallet = await this.walletRepo.findById(command.walletId);
      if (!wallet) throw new Error('Wallet not found');

      // 2. Execute business logic (Domain handles validation)
      wallet.credit(command.amount);

      // 3. Save aggregate
      await this.walletRepo.save(wallet, manager);

      // 4. Create and save Outbox event (Guaranteed atomically)
      const eventPayload = {
        walletId: wallet.id,
        amountCredited: command.amount,
        newBalance: wallet.balance,
        timestamp: new Date().toISOString()
      };

      await this.outboxRepo.save({
        aggregateType: 'Wallet',
        aggregateId: wallet.id,
        eventType: 'payment.events.wallet.credited',
        payload: JSON.stringify(eventPayload),
        createdAt: new Date(),
        published: false
      }, manager);
    });
  }
}