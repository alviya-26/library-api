import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn } from 'typeorm';

@Entity('outbox')
export class OutboxModel {
  @PrimaryGeneratedColumn('uuid')
  id!: string;

  @Column({ type: 'varchar' })
  aggregate_type!: string;

  @Column({ type: 'uuid' })
  aggregate_id!: string;

  @Column({ type: 'varchar' })
  event_type!: string;

  @Column({ type: 'jsonb' })
  payload!: string;

  @CreateDateColumn()
  created_at!: Date;

  @Column({ type: 'boolean', default: false })
  published!: boolean;

  @Column({ type: 'timestamp', nullable: true })
  published_at!: Date;
}