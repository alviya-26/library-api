import { AppDataSource } from "../data-source.js";
import { Wallet, WalletStatus } from "../entities/Wallet.js";
import { OutboxEvent } from "../entities/OutboxEvent.js";
import { OptimisticLockVersionMismatchError } from "typeorm";
import { Logger } from "../utils/Logger.js";

export class WalletService {
  private walletRepo = AppDataSource.getRepository(Wallet);
  private outboxRepo = AppDataSource.getRepository(OutboxEvent);

  private createOutboxEvent(topic: string, payload: any): OutboxEvent {
    const event = new OutboxEvent();
    event.topic = topic;
    event.payload = payload;
    return event;
  }

  async createWallet(user_id: number): Promise<Wallet> {
    Logger.debug(`WalletService: Creating wallet`, { user_id });
    const existing = await this.walletRepo.findOne({ where: { user_id } });
    if (existing) {
      Logger.warn(`WalletService: Wallet already exists`, { user_id });
      throw new Error("Wallet already exists for this user");
    }

    return await AppDataSource.transaction(async (manager) => {
      const wallet = manager.create(Wallet, { user_id, balance: 0 });
      const savedWallet = await manager.save(wallet);

      const event = this.createOutboxEvent("wallet.created", savedWallet);
      await manager.save(event);

      Logger.info(`WalletService: Wallet and outbox event persisted`, { wallet_id: savedWallet.wallet_id, user_id });
      return savedWallet;
    });
  }

  async getWalletById(id: number): Promise<Wallet> {
    Logger.debug(`WalletService: Fetching wallet`, { wallet_id: id });
    const wallet = await this.walletRepo.findOne({ where: { wallet_id: id } });
    if (!wallet) {
      Logger.warn(`WalletService: Wallet not found`, { wallet_id: id });
      throw new Error("Wallet not found");
    }
    return wallet;
  }

  async getWalletByUserId(user_id: number): Promise<Wallet> {
    Logger.debug(`WalletService: Fetching wallet by user`, { user_id });
    const wallet = await this.walletRepo.findOne({ where: { user_id } });
    if (!wallet) {
      Logger.warn(`WalletService: Wallet not found for user`, { user_id });
      throw new Error("Wallet not found for this user");
    }
    return wallet;
  }

  async getAllWallets(): Promise<Wallet[]> {
    Logger.debug(`WalletService: Fetching all wallets`);
    const wallets = await this.walletRepo.find();
    Logger.info(`WalletService: Wallets retrieved`, { count: wallets.length });
    return wallets;
  }

  async creditWallet(id: number, amount: number): Promise<Wallet> {
    Logger.debug(`WalletService: Crediting wallet`, { wallet_id: id, amount });
    if (amount <= 0) {
      Logger.warn(`WalletService: Credit rejected because amount is not positive`, { wallet_id: id, amount });
      throw new Error("Credit amount must be positive");
    }

    try {
      return await AppDataSource.transaction(async (manager) => {
        const wallet = await manager.findOne(Wallet, { where: { wallet_id: id } });
        if (!wallet) throw new Error("Wallet not found");
        if (wallet.status !== WalletStatus.ACTIVE) throw new Error("Wallet is passive");

        wallet.balance = Number(wallet.balance) + Number(amount);
        // wallet.date_of_last_update = new Date();

        const updatedWallet = await manager.save(wallet);

        const event = this.createOutboxEvent("wallet.credited", {
          id,
          amount,
          balance: updatedWallet.balance,
        });
        await manager.save(event);

        Logger.info(`WalletService: Wallet credited and outbox event persisted`, { wallet_id: id, balance: updatedWallet.balance });
        return updatedWallet;
      });
    } catch (error) {
      if (error instanceof OptimisticLockVersionMismatchError) {
        throw new Error("Concurrent modification detected. Please try again.");
      }
      throw error;
    }
  }

  async debitWallet(id: number, amount: number): Promise<Wallet> {
    Logger.debug(`WalletService: Debiting wallet`, { wallet_id: id, amount });
    if (amount <= 0) {
      Logger.warn(`WalletService: Debit rejected because amount is not positive`, { wallet_id: id, amount });
      throw new Error("Debit amount must be positive");
    }

    return await AppDataSource.transaction(async (manager) => {
      const wallet = await manager.findOne(Wallet, { where: { wallet_id: id } });
      if (!wallet) throw new Error("Wallet not found");

      const newBalance = Number(wallet.balance) - Number(amount);
      if (newBalance < 0) {
        Logger.warn(`WalletService: Debit rejected because balance is insufficient`, { wallet_id: id, amount });
        throw new Error("Insufficient balance");
      }

      wallet.balance = newBalance;
      // wallet.date_of_last_update = new Date();

      const updatedWallet = await manager.save(wallet);

      const event = this.createOutboxEvent("wallet.debited", {
        id,
        amount,
        balance: updatedWallet.balance,
      });
      await manager.save(event);

      Logger.info(`WalletService: Wallet debited and outbox event persisted`, { wallet_id: id, balance: updatedWallet.balance });
      return updatedWallet;
    });
  }

  async updateWallet(id: number, data: Partial<Wallet>): Promise<Wallet> {
    Logger.debug(`WalletService: Updating wallet`, { wallet_id: id });
    return await AppDataSource.transaction(async (manager) => {
      const wallet = await manager.findOne(Wallet, { where: { wallet_id: id } });
      if (!wallet) throw new Error("Wallet not found");

      Object.assign(wallet, data);
      // wallet.date_of_last_update = new Date();

      const updated = await manager.save(wallet);
      const event = this.createOutboxEvent("wallet.updated", updated);
      await manager.save(event);

      Logger.info(`WalletService: Wallet updated and outbox event persisted`, { wallet_id: id });
      return updated;
    });
  }

  async softDeleteWallet(id: number): Promise<void> {
    Logger.debug(`WalletService: Soft deleting wallet`, { wallet_id: id });
    await AppDataSource.transaction(async (manager) => {
      const wallet = await manager.findOne(Wallet, { where: { wallet_id: id } });
      if (!wallet) throw new Error("Wallet not found");

      await manager.softDelete(Wallet, id);

      const event = this.createOutboxEvent("wallet.deleted", { id });
      await manager.save(event);
      Logger.info(`WalletService: Wallet deleted and outbox event persisted`, { wallet_id: id });
    });
  }
}


// import { AppDataSource } from "../data-source.js";
// import { Wallet, WalletStatus } from "../entities/Wallet.js";
// import { OutboxEvent } from "../entities/OutboxEvent.js";
// import { OptimisticLockVersionMismatchError } from "typeorm";

// export class WalletService {
//   // Lean Repository References
//   private walletRepo = AppDataSource.getRepository(Wallet);

//   private createOutboxEvent(topic: string, payload: any): OutboxEvent {
//     const event = new OutboxEvent();
//     event.topic = topic;
//     event.payload = payload;
//     return event;
//   }

//   async createWallet(user_id: string): Promise<Wallet> {
//     const existing = await this.walletRepo.findOne({ where: { user_id } });
//     if (existing) throw new Error("Wallet already exists for this user");

//     const queryRunner = AppDataSource.createQueryRunner();
//     await queryRunner.connect();
//     await queryRunner.startTransaction();

//     try {
//       const wallet = queryRunner.manager.create(Wallet, { user_id, balance: 0 });
//       const savedWallet = await queryRunner.manager.save(wallet);

//       const event = this.createOutboxEvent("wallet.created", savedWallet);
//       await queryRunner.manager.save(event);

//       await queryRunner.commitTransaction();
//       return savedWallet;
//     } catch (error) {
//       await queryRunner.rollbackTransaction();
//       throw error;
//     } finally {
//       await queryRunner.release();
//     }
//   }

//   async getWalletById(id: string): Promise<Wallet> {
//     const wallet = await this.walletRepo.findOne({ where: { id } });
//     if (!wallet) throw new Error("Wallet not found");
//     return wallet;
//   }

//   async getWalletByUserId(user_id: string): Promise<Wallet> {
//     const wallet = await this.walletRepo.findOne({ where: { user_id } });
//     if (!wallet) throw new Error("Wallet not found for this user");
//     return wallet;
//   }

//   async getAllWallets(): Promise<Wallet[]> {
//     return await this.walletRepo.find();
//   }

//   async creditWallet(id: string, amount: number): Promise<Wallet> {
//     if (amount <= 0) throw new Error("Credit amount must be positive");

//     const queryRunner = AppDataSource.createQueryRunner();
//     await queryRunner.connect();
//     await queryRunner.startTransaction();

//     try {
//       const wallet = await queryRunner.manager.findOne(Wallet, { where: { id } });
//       if (!wallet) throw new Error("Wallet not found");
//       if (wallet.status !== WalletStatus.ACTIVE) throw new Error("Wallet is passive");

//       wallet.balance = Number(wallet.balance) + Number(amount);
//       wallet.date_of_last_update = new Date();

//       const updatedWallet = await queryRunner.manager.save(wallet);

//       const event = this.createOutboxEvent("wallet.credited", { id, amount, balance: updatedWallet.balance });
//       await queryRunner.manager.save(event);

//       await queryRunner.commitTransaction();
//       return updatedWallet;
//     } catch (error) {
//       await queryRunner.rollbackTransaction();
//       if (error instanceof OptimisticLockVersionMismatchError) {
//         throw new Error("Concurrent modification detected. Please try again.");
//       }
//       throw error;
//     } finally {
//       await queryRunner.release();
//     }
//   }

//   async debitWallet(id: string, amount: number): Promise<Wallet> {
//     if (amount <= 0) throw new Error("Debit amount must be positive");

//     const queryRunner = AppDataSource.createQueryRunner();
//     await queryRunner.connect();
//     await queryRunner.startTransaction();

//     try {
//       const wallet = await queryRunner.manager.findOne(Wallet, { where: { id } });
//       if (!wallet) throw new Error("Wallet not found");

//       const newBalance = Number(wallet.balance) - Number(amount);
//       if (newBalance < 0) throw new Error("Insufficient balance");

//       wallet.balance = newBalance;
//       wallet.date_of_last_update = new Date();

//       const updatedWallet = await queryRunner.manager.save(wallet);

//       const event = this.createOutboxEvent("wallet.debited", { id, amount, balance: updatedWallet.balance });
//       await queryRunner.manager.save(event);

//       await queryRunner.commitTransaction();
//       return updatedWallet;
//     } catch (error) {
//       await queryRunner.rollbackTransaction();
//       throw error;
//     } finally {
//       await queryRunner.release();
//     }
//   }

//   async updateWallet(id: string, data: Partial<Wallet>): Promise<Wallet> {
//     const wallet = await this.getWalletById(id);
//     Object.assign(wallet, data);
//     wallet.date_of_last_update = new Date();
    
//     const updated = await this.walletRepo.save(wallet);

//     const outboxRepo = AppDataSource.getRepository(OutboxEvent);
//     await outboxRepo.save(this.createOutboxEvent("wallet.updated", updated));

//     return updated;
//   }

//   async softDeleteWallet(id: string): Promise<void> {
//     await this.getWalletById(id);
//     await this.walletRepo.softDelete(id);

//     const outboxRepo = AppDataSource.getRepository(OutboxEvent);
//     await outboxRepo.save(this.createOutboxEvent("wallet.deleted", { id }));
//   }
// }