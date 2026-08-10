import { InvalidWalletOperationException } from '../exceptions/InvalidWalletOperationException';

export enum WalletStatus {
  ACTIVE = 'ACTIVE',
  PASSIVE = 'PASSIVE',
}

export class Wallet {
  constructor(
    public readonly id: string,
    public readonly userId: string,
    public balance: number,
    public status: WalletStatus,
    public readonly dateOfCreation: Date,
    public dateOfLastUpdate: Date,
    public readonly version: number = 1 // For Optimistic Locking
  ) {}

  public credit(amount: number): void {
    if (amount <= 0) throw new InvalidWalletOperationException('Credit amount must be positive');
    if (this.status !== WalletStatus.ACTIVE) throw new InvalidWalletOperationException('Wallet is not active');
    
    this.balance += amount;
    this.dateOfLastUpdate = new Date();
  }

  public debit(amount: number): void {
    if (amount <= 0) throw new InvalidWalletOperationException('Debit amount must be positive');
    if (this.status !== WalletStatus.ACTIVE) throw new InvalidWalletOperationException('Wallet is not active');
    if (this.balance - amount < 0) throw new InvalidWalletOperationException('Insufficient funds: Balance cannot be negative');
    
    this.balance -= amount;
    this.dateOfLastUpdate = new Date();
  }
}