import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn } from "typeorm";

@Entity("outbox_events")
export class OutboxEvent {
  @PrimaryGeneratedColumn()
  id!: number;

  @Column({ type: "varchar" })
  topic!: string;

  @Column({ type: "jsonb" })
  payload!: any;

  @Column({ type: "varchar", default: "PENDING" })
  status!: string;

  @CreateDateColumn()
  created_at!: Date;
}