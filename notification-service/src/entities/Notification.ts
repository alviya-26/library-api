import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn } from "typeorm";

export enum NotificationStatus {
  SENT = "SENT",
  FAILED = "FAILED",
}

export enum NotificationType {
  DUE_CREATED = "DUE_CREATED",
  DUE_PAID = "DUE_PAID",
}

@Entity("notifications")
export class Notification {
  @PrimaryGeneratedColumn("uuid")
  id!: string;

  @Column({ type: "int" })
  userId!: number;

  @Column({ type: "enum", enum: NotificationType })
  type!: NotificationType;

  @Column({ type: "varchar", length: 255 })
  recipientEmail!: string;

  @Column({ type: "varchar", length: 255 })
  subject!: string;

  @Column({ type: "text" })
  messageBody!: string;

  @Column({ type: "enum", enum: NotificationStatus })
  status!: NotificationStatus;

  @Column({ type: "text", nullable: true })
  errorMessage?: string;

  @CreateDateColumn()
  createdAt!: Date;
}