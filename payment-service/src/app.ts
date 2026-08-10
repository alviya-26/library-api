import { DataSource } from 'typeorm';
import { Kafka } from 'kafkajs';
import { WalletRepository } from './infrastructure/database/repositories/WalletRepository.js';
import { CommandBus } from './application/buses/CommandBus.js';
import { CreditWalletCommandHandler } from './application/handlers/CreditWalletCommandHandler.js';
import { CommandConsumer } from './infrastructure/kafka/consumers/CommandConsumer.js';

export async function bootstrap(dataSource: DataSource) {
  // 1. Init Kafka
  const kafka = new Kafka({
    clientId: process.env.KAFKA_CLIENT_ID,
    brokers: (process.env.KAFKA_BROKERS || '').split(','),
  });

  // 2. Init Repositories
  const walletRepo = new WalletRepository(dataSource.getRepository('WalletModel'));
  const outboxRepo = new OutboxRepository(dataSource.getRepository('OutboxModel'));
  
  // 3. Init Transaction Manager
  const dbTransaction = new PostgresTransactionManager(dataSource);

  // 4. Register Handlers in Command Bus
  const commandBus = new CommandBus();
  commandBus.register(
    'payment.command.credit-wallet', 
    new CreditWalletCommandHandler(walletRepo, outboxRepo, dbTransaction)
  );

  // 5. Start Kafka Consumers
  const commandConsumer = new CommandConsumer(kafka, inboxRepo, commandBus, kafkaProducer);
  await commandConsumer.start();

  // 6. Start Outbox Polling
  const outboxWorker = new OutboxWorker(dataSource.getRepository('OutboxModel'), kafkaProducer);
  outboxWorker.startPolling();
  
  console.log('Payment Service started successfully.');
}