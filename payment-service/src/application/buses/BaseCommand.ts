export abstract class BaseCommand {
  constructor(
    public readonly correlationId: string,
    public readonly causationId: string,
    public readonly requestId: string
  ) {}
}