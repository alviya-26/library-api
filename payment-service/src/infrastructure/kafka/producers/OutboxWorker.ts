import { Repository } from 'typeorm';
import { OutboxModel } from '../../database/entities/OutboxModel.js';
import { KafkaProducer } from './KafkaProducer.js';

export class OutboxWorker {
  constructor(
    private outboxRepo: Repository<OutboxModel>,
    private kafkaProducer: KafkaProducer
  ) {}

  async startPolling() {
    const interval = parseInt(process.env.OUTBOX_POLL_INTERVAL || '5000');
    
    setInterval(async () => {
      // Find unpublished events, order by creation date
      const events = await this.outboxRepo.find({
        where: { published: false },
        order: { created_at: 'ASC' },
        take: 100 
      });

      for (const event of events) {
        try {
          await this.kafkaProducer.publish(event.event_type, JSON.parse(event.payload));
          
          // Mark as published
          event.published = true;
          event.published_at = new Date();
          await this.outboxRepo.save(event);
        } catch (error) {
          // Handle exponential backoff / DLQ logic here
          console.error(`Failed to publish outbox event ${event.id}`, error);
        }
      }
    }, interval);
  }
}