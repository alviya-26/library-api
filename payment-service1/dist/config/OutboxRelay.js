import { AppDataSource } from "../data-source.js";
import { OutboxEvent } from "../entities/OutboxEvent.js";
import { producer } from "./kafka.js";
import { Logger } from "../utils/Logger.js";
export class OutboxRelay {
    static async startRelay() {
        setInterval(async () => {
            try {
                const outboxRepo = AppDataSource.getRepository(OutboxEvent);
                const events = await outboxRepo.find({
                    where: { status: "PENDING" },
                    take: 50,
                    order: { created_at: "ASC" }
                });
                for (const event of events) {
                    try {
                        await producer.send({
                            topic: event.topic,
                            messages: [{ value: JSON.stringify(event.payload) }]
                        });
                        event.status = "PROCESSED";
                        await outboxRepo.save(event);
                    }
                    catch (error) {
                        Logger.error(`Failed to publish outbox event ${event.id}`, error);
                        event.status = "FAILED";
                        await outboxRepo.save(event);
                    }
                }
            }
            catch (error) {
                Logger.error("Outbox relay polling failed", error);
            }
        }, 5000);
    }
}
