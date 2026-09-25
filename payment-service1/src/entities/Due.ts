import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, UpdateDateColumn, DeleteDateColumn } from "typeorm";
import { UUID } from "typeorm/driver/mongodb/bson.typings.js";

export enum DueStatus {
  UNPAID = "UNPAID",
  PAID = "PAID",
  ERROR = "ERROR"
}

@Entity("dues")
export class Due {
  @PrimaryGeneratedColumn("uuid")
  due_id!: string;

  @Column({ type: "integer" })
  user_id!: number;

  @Column({ type: "varchar", length: 70, nullable: true })
  user_email!: string;

  @Column({ type: "integer" })
  loan_id!: number;

  @Column({ type: "decimal", precision: 12, scale: 2 })
  amount!: number;

  @Column({ type: "enum", enum: DueStatus, default: DueStatus.UNPAID })
  status!: DueStatus;

  @Column({ type: "timestamp", nullable: true })
  date_of_payment?: Date;

  @Column({ type: "integer", nullable: true }) // from user table
  issued_by!: number;

  @CreateDateColumn()
  created_at!: Date;

  @UpdateDateColumn()
  updated_at!: Date;

}