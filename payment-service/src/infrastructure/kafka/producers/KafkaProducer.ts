import { Kafka, Producer, RecordMetadata } from 'kafkajs';

export class KafkaProducer {
  private producer: Producer;

  constructor(kafka: Kafka) {
    this.producer = kafka.producer();
  }

  async connect(): Promise<void> {
    await this.producer.connect();
  }

  async publish(topic: string, payload: any): Promise<RecordMetadata[]> {
    return this.producer.send({
      topic,
      messages: [
        {
          key: payload.aggregateId || payload.correlationId,
          value: JSON.stringify(payload)
        }
      ]
    });
  }

  async sendReply(reply: any): Promise<void> {
    // Determine the reply topic based on standard conventions
    const replyTopic = `payment.reply.${reply.correlationId}`;
    await this.publish(replyTopic, reply);
  }
}