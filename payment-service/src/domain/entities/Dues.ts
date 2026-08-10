import { InvalidDueOperationException } from '../exceptions/InvalidDueOperationException.js';

export enum DueStatus {
  PENDING = 'PENDING',
  PAID = 'PAID',
  ERROR = 'ERROR'
}

export class Dues {
  constructor(
    public readonly id: string,
    public readonly userId: string,
    public readonly loanId: string,
    public readonly amount: number,
    public status: DueStatus,
    public readonly issuedBy: string,
    public readonly dateOfCreation: Date,
    public dateOfPayment: Date | null,
    public readonly version: number = 1
  ) {
    if (this.amount <= 0) {
      throw new InvalidDueOperationException('Due amount must be positive');
    }
  }

  public markAsPaid(): void {
    if (this.status === DueStatus.PAID) {
      throw new InvalidDueOperationException('Due is already paid');
    }
    this.status = DueStatus.PAID;
    this.dateOfPayment = new Date();
  }

  public markAsError(): void {
    this.status = DueStatus.ERROR;
  }
}