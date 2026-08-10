import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, UpdateDateColumn, DeleteDateColumn, VersionColumn, Check } from "typeorm";

export enum WalletStatus {
  ACTIVE = "ACTIVE",
  PASSIVE = "PASSIVE"
}

@Entity("wallets")
@Check(`"balance" >= 0`)
export class Wallet {
  @PrimaryGeneratedColumn()
  wallet_id!: number;

  @Column({ type: "integer", unique: true })
  user_id!: number;

  @Column({ type: "decimal", precision: 12, scale: 2, default: 0 })
  balance!: number;

  @Column({ type: "enum", enum: WalletStatus, default: WalletStatus.ACTIVE })
  status!: WalletStatus;

  @CreateDateColumn()
  created_at!: Date;

  @UpdateDateColumn()
  updated_at!: Date;

  @DeleteDateColumn()
  deleted_at?: Date;

  @VersionColumn()
  version!: number;
}