import { BaseCommand } from './BaseCommand.js';

export interface ICommandHandler<T extends BaseCommand> {
  execute(command: T): Promise<void>;
}

export class CommandBus {
  private handlers: Map<string, ICommandHandler<any>> = new Map();

  public register(topic: string, handler: ICommandHandler<any>): void {
    if (this.handlers.has(topic)) {
      throw new Error(`Handler already registered for topic: ${topic}`);
    }
    this.handlers.set(topic, handler);
  }

  public async dispatch(topic: string, command: BaseCommand): Promise<void> {
    const handler = this.handlers.get(topic);
    if (!handler) {
      throw new Error(`No handler found for topic: ${topic}`);
    }
    
    // Support for middleware/logging can be injected here
    console.log(`[CommandBus] Dispatching command for topic: ${topic}`, { correlationId: command.correlationId });
    
    await handler.execute(command);
  }
}