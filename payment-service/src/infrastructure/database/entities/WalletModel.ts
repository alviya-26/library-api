import { Entity, PrimaryColumn, Column, CreateDateColumn, UpdateDateColumn, DeleteDateColumn, VersionColumn } from 'typeorm';

@Entity('wallets')
export class WalletModel {
  @PrimaryColumn('uuid')
  id!: string;

  @Column('uuid', { unique: true })
  user_id!: string;

  @Column('decimal', { precision: 12, scale: 2 })
  balance!: number;

  @Column({ type: 'varchar', length: 20 })
  status!: string;

  @CreateDateColumn()
  created_at!: Date;

  @UpdateDateColumn()
  updated_at!: Date;

  @DeleteDateColumn()
  deleted_at!: Date;

  @VersionColumn()
  version!: number;
}