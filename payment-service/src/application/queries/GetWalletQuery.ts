export class GetWalletQuery {
  constructor(
    public readonly userId: string,
    public readonly correlationId: string,
    public readonly requestId: string
  ) {}
}