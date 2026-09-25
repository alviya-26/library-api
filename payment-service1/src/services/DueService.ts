import { AppDataSource } from "../data-source.js";
import { Due, DueStatus } from "../entities/Due.js";
import { LoanOverdueEvent } from "../types/kafkaEvents.js";
import { publishDueCreatedEvent, publishDuePaidEvent } from "../kafka/dueProducer.js";
import { OutboxEvent } from "../entities/OutboxEvent.js";
import { Logger } from "../utils/Logger.js";

const DAILY_FINE_RATE = 2.00;

export class DueService {
  private dueRepo = AppDataSource.getRepository(Due);

  private createOutboxEvent(topic: string, payload: any): OutboxEvent {
    const event = new OutboxEvent();
    event.topic = topic;
    event.payload = payload;
    return event;
  }

  async createDue(payload: LoanOverdueEvent): Promise<Due> {
    const { loan_id, user_id, user_email, overdue_days } = payload;
    Logger.info(`DueService: Creating due`, { loan_id, user_id, overdue_days });

    return await AppDataSource.transaction(async (transactionalEntityManager) => {
      // Idempotency Check: Prevent duplicate dues for the same loan
      const existingDue = await transactionalEntityManager.findOne(Due, {
        where: { loan_id },
      });

      if (existingDue) {
        Logger.warn(`Due already exists for Loan ID: ${loan_id}`);
        return existingDue;
      }

      // Calculate fine amount
      const fineAmount = overdue_days * DAILY_FINE_RATE;

      // Create new Due entity
      const newDue = transactionalEntityManager.create(Due, {
        loan_id,
        user_id,
        user_email,
        amount: fineAmount,
        status: DueStatus.UNPAID,
        reason: `Overdue by ${overdue_days} day(s)`,
      });

      const savedDue = await transactionalEntityManager.save(Due, newDue);
      Logger.info(`[DB Transaction] Saved Due ID: ${savedDue.due_id} for Loan ID: ${loan_id}`);

      // Publish event back to Library Service to set due_id on Loan record
      await publishDueCreatedEvent({
        due_id: savedDue.due_id,
        loan_id: savedDue.loan_id,
        user_id: savedDue.user_id,
        user_email: savedDue.user_email,
        amount: Number(savedDue.amount),
      });
      Logger.info(`DueService: Due-created event published`, { due_id: savedDue.due_id, loan_id });

      return savedDue;
    });
  }

  async getDueById(due_id: string): Promise<Due> {
    Logger.debug(`DueService: Fetching due`, { due_id });
    const due = await this.dueRepo.findOne({ where: { due_id } });
    if (!due) {
      Logger.warn(`DueService: Due not found`, { due_id });
      throw new Error("Due not found");
    }
    return due;
  }

  async getDuesAll(): Promise<Due[]> {
    Logger.debug(`DueService: Fetching all dues`);
    const dues = await this.dueRepo.find();
    Logger.info(`DueService: Dues retrieved`, { count: dues.length });
    return dues;
  }

  async getDuesByUserId(user_id: number): Promise<Due[]> {
    Logger.debug(`DueService: Fetching dues by user`, { user_id });
    const dues = await this.dueRepo.find({ where: { user_id } });
    Logger.info(`DueService: User dues retrieved`, { user_id, count: dues.length });
    return dues;
  }

  async getDuesByLoanId(loan_id: number): Promise<Due[]> {
    Logger.debug(`DueService: Fetching dues by loan`, { loan_id });
    const dues = await this.dueRepo.find({ where: { loan_id } });
    Logger.info(`DueService: Loan dues retrieved`, { loan_id, count: dues.length });
    return dues;
  }

  async getDuesByStatus(status: DueStatus): Promise<Due[]> {
    Logger.debug(`DueService: Fetching dues by status`, { status });
    const dues = await this.dueRepo.find({ where: { status } });
    Logger.info(`DueService: Status dues retrieved`, { status, count: dues.length });
    return dues;
  }

  async markAsPaid(dueId: string, userId: number): Promise<Due> {
    Logger.debug(`DueService: Processing payment for Due ID`, { dueId, userId });

    return await AppDataSource.transaction(async (transactionalEntityManager) => {
      // Fetch the Due record inside the transaction
      const due = await transactionalEntityManager.findOne(Due, {
        where: { due_id: dueId },
      });

      if (!due) {
        Logger.warn(`DueService: Payment rejected because due was not found`, { dueId });
        throw new Error("DUE_NOT_FOUND");
      }

      // Authorization check (ensure user owns the due record)
      if (due.user_id !== userId) {
        Logger.warn(`DueService: Payment rejected because user is unauthorized`, { dueId, userId });
        throw new Error("UNAUTHORIZED_DUE_PAYMENT");
      }

      if (due.status === DueStatus.PAID) {
        Logger.warn(`DueService: Payment rejected because due is already paid`, { dueId });
        throw new Error("DUE_ALREADY_PAID");
      }

      if (due.status === DueStatus.ERROR) {
        Logger.warn(`DueService: Payment rejected because due is in error state`, { dueId });
        throw new Error("ERROR IN PAYMENT");
      }

      // Update status to PAID
      due.status = DueStatus.PAID;
      const updatedDue = await transactionalEntityManager.save(Due, due);

      Logger.info(`[DB Transaction] Due ID ${dueId} marked as PAID.`);

      // Emit 'due.paid' event to Kafka so Library Service transitions loan state to 'Returned'
      await publishDuePaidEvent({
        due_id: updatedDue.due_id,
        amount: updatedDue.amount,
        loan_id: updatedDue.loan_id,
        user_id: updatedDue.user_id,
        user_email: updatedDue.user_email,
      });
      Logger.info(`DueService: Due-paid event published`, { due_id: updatedDue.due_id, loan_id: updatedDue.loan_id });

      return updatedDue;
    });
  }

  async markAsError(due_id: string): Promise<Due> {
    Logger.info(`DueService: Marking due as error`, { due_id });
    return await AppDataSource.transaction(async (manager) => {
      const due = await manager.findOne(Due, { where: { due_id } });
      if (!due) {
        Logger.warn(`DueService: Cannot mark missing due as error`, { due_id });
        throw new Error("Due not found");
      }

      due.status = DueStatus.ERROR;

      const updated = await manager.save(due);
      const event = this.createOutboxEvent("due.updated", updated);
      await manager.save(event);
      Logger.info(`DueService: Due marked as error and outbox event persisted`, { due_id });

      return updated;
    });
  }

  async updateDue(due_id: string, data: Partial<Due>): Promise<Due> {
    Logger.info(`DueService: Updating due`, { due_id });
    return await AppDataSource.transaction(async (manager) => {
      const due = await manager.findOne(Due, { where: { due_id } });
      if (!due) {
        Logger.warn(`DueService: Cannot update missing due`, { due_id });
        throw new Error("Due not found");
      }

      Object.assign(due, data);

      const updated = await manager.save(due);
      const event = this.createOutboxEvent("due.updated", updated);
      await manager.save(event);
      Logger.info(`DueService: Due updated and outbox event persisted`, { due_id });

      return updated;
    });
  }
}



// import { AppDataSource } from "../data-source.js";
// import { Due, DueStatus } from "../entities/Due.js";
// import { OutboxEvent } from "../entities/OutboxEvent.js";

// export class DueService {
//   private dueRepo = AppDataSource.getRepository(Due);

//   private createOutboxEvent(topic: string, payload: any): OutboxEvent {
//     const event = new OutboxEvent();
//     event.topic = topic;
//     event.payload = payload;
//     return event;
//   }

//   async createDue(data: Partial<Due>): Promise<Due> {
//     const queryRunner = AppDataSource.createQueryRunner();
//     await queryRunner.connect();
//     await queryRunner.startTransaction();

//     try {
//       const due = queryRunner.manager.create(Due, {
//         ...data,
//         date_of_creation: new Date(),
//         status: DueStatus.YET_TO_PAY
//       });

//       const savedDue = await queryRunner.manager.save(due);
//       const event = this.createOutboxEvent("due.created", savedDue);
//       await queryRunner.manager.save(event);

//       await queryRunner.commitTransaction();
//       return savedDue;
//     } catch (error) {
//       await queryRunner.rollbackTransaction();
//       throw error;
//     } finally {
//       await queryRunner.release();
//     }
//   }

//   async getDueById(id: string): Promise<Due> {
//     const due = await this.dueRepo.findOne({ where: { id } });
//     if (!due) throw new Error("Due not found");
//     return due;
//   }

//   async getAllDues(): Promise<Due[]> {
//     return await this.dueRepo.find();
//   }

//   async getDuesByUserId(user_id: string): Promise<Due[]> {
//     return await this.dueRepo.find({ where: { user_id } });
//   }

//   async getDuesByLoanId(loan_id: string): Promise<Due[]> {
//     return await this.dueRepo.find({ where: { loan_id } });
//   }

//   async getDuesByStatus(status: DueStatus): Promise<Due[]> {
//     return await this.dueRepo.find({ where: { status } });
//   }

//   async markAsPaid(id: string): Promise<Due> {
//     const due = await this.getDueById(id);
//     due.status = DueStatus.PAID;
//     due.date_of_payment = new Date();

//     const updated = await this.dueRepo.save(due);

//     const outboxRepo = AppDataSource.getRepository(OutboxEvent);
//     await outboxRepo.save(this.createOutboxEvent("due.paid", updated));

//     return updated;
//   }

//   async markAsError(id: string): Promise<Due> {
//     const due = await this.getDueById(id);
//     due.status = DueStatus.ERROR;

//     const updated = await this.dueRepo.save(due);

//     const outboxRepo = AppDataSource.getRepository(OutboxEvent);
//     await outboxRepo.save(this.createOutboxEvent("due.updated", updated));

//     return updated;
//   }

//   async updateDue(id: string, data: Partial<Due>): Promise<Due> {
//     const due = await this.getDueById(id);
//     Object.assign(due, data);

//     const updated = await this.dueRepo.save(due);

//     const outboxRepo = AppDataSource.getRepository(OutboxEvent);
//     await outboxRepo.save(this.createOutboxEvent("due.updated", updated));

//     return updated;
//   }

//   async softDeleteDue(id: string): Promise<void> {
//     await this.getDueById(id);
//     await this.dueRepo.softDelete(id);

//     const outboxRepo = AppDataSource.getRepository(OutboxEvent);
//     await outboxRepo.save(this.createOutboxEvent("due.deleted", { id }));
//   }
// }