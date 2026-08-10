import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn } from 'typeorm';

@Entity('inbox')
export class InboxModel {
  @PrimaryGeneratedColumn('uuid')
  id!: string;

  @Column({ type: 'varchar', unique: true })
  message_id!: string;

  @Column({ type: 'varchar' })
  correlation_id!: string;

  @Column({ type: 'varchar' })
  topic!: string;

  @Column({ type: 'jsonb' })
  payload: any;

  @CreateDateColumn()
  processed_at!: Date;

  @Column({ type: 'varchar' })
  processing_status!: string;

  @Column({ type: 'jsonb', nullable: true })
  reply: any;
}