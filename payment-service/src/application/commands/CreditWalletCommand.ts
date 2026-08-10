import { BaseCommand } from '../buses/BaseCommand.js';

export class CreditWalletCommand extends BaseCommand {
  constructor(
    public readonly walletId: string,
    public readonly amount: number,
    correlationId: string,
    causationId: string,
    requestId: string
  ) {
    super(correlationId, causationId, requestId);
  }
}