import { Entity, PrimaryGeneratedColumn, Column, ManyToOne, JoinColumn, CreateDateColumn, UpdateDateColumn } from "typeorm";
import { User } from "./User.ts";
import { Book } from "./Book.ts";

@Entity()
export class Loan {
  @PrimaryGeneratedColumn()
    loan_id!: number;

  @ManyToOne(() => Book)
    @JoinColumn({ name: "book_id" })
    book!: Book;

  @ManyToOne(() => User)
    @JoinColumn({ name: "user_id" })
    user!: User;

  @Column({ type: "date" })
    issue_date!: string;

  @Column({ type: "date" })
    due_date!: string;

  @Column({ type: "date", nullable: true })
    returned_date!: string;

  @Column({ type: "enum", enum: ["Issued", "Returned", "Overdue", "Awaiting_Payment"], default: "Issued" })
    status!: string;

  @Column({ type: "uuid", nullable: true })
    due_id!: string | null;

  @CreateDateColumn({ type: "timestamp with time zone", nullable: true })
    created_at!: Date;

  @UpdateDateColumn({ type: "timestamp with time zone", nullable: true })
    updated_at!: Date;
}