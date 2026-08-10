import { Kafka, Consumer, EachMessagePayload } from 'kafkajs';
import { InboxRepository } from '../../database/repositories/InboxRepository.js';
import { CommandBus } from '../../../application/buses/CommandBus.js';
import { KafkaProducer } from '../producers/KafkaProducer.js';

export class CommandConsumer {
  private consumer: Consumer;

  constructor(
    kafka: Kafka,
    private inboxRepo: InboxRepository,
    private commandBus: CommandBus,
    private producer: KafkaProducer
  ) {
    this.consumer = kafka.consumer({ groupId: process.env.KAFKA_GROUP_ID || 'payment-service-group' });
  }

  async start() {
    await this.consumer.connect();
    await this.consumer.subscribe({ topic: /payment\.command\..*/, fromBeginning: false });

    await this.consumer.run({
      eachMessage: async ({ topic, partition, message }: EachMessagePayload) => {
        const payload = JSON.parse(message.value?.toString() || '{}');
        const { requestId, correlationId, causationId } = payload;

        // 1. Inbox Pattern: Check Idempotency
        const alreadyProcessed = await this.inboxRepo.hasBeenProcessed(requestId);
        if (alreadyProcessed) {
          // Return the cached reply if already processed
          const previousReply = await this.inboxRepo.getReply(requestId);
          await this.producer.sendReply(previousReply);
          return;
        }

        try {
          // 2. Dispatch to Command Bus
          await this.commandBus.dispatch(topic, payload);

          // 3. Construct Success Reply
          const reply = this.buildReply(payload, true, 'Processed successfully');
          
          // 4. Save to Inbox and send Reply
          await this.inboxRepo.saveRecord(requestId, topic, payload, reply);
          await this.producer.sendReply(reply);

        } catch (error) {
          // 5. Handle DLQ / Retries logic here
          const reply = this.buildReply(payload, false, error.message);
          await this.producer.sendReply(reply);
        }
      },
    });
  }

  private buildReply(payload: any, success: boolean, message: string) {
    return {
      requestId: payload.requestId,
      correlationId: payload.correlationId,
      causationId: payload.causationId,
      success,
      message,
      data: {} // Populate with actual response DTO if needed
    };
  }
}