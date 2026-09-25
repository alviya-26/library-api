var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, UpdateDateColumn, DeleteDateColumn, VersionColumn, Check } from "typeorm";
export var WalletStatus;
(function (WalletStatus) {
    WalletStatus["ACTIVE"] = "ACTIVE";
    WalletStatus["PASSIVE"] = "PASSIVE";
})(WalletStatus || (WalletStatus = {}));
let Wallet = class Wallet {
    wallet_id;
    user_id;
    balance;
    status;
    created_at;
    updated_at;
    deleted_at;
    version;
};
__decorate([
    PrimaryGeneratedColumn(),
    __metadata("design:type", Number)
], Wallet.prototype, "wallet_id", void 0);
__decorate([
    Column({ type: "integer", unique: true }),
    __metadata("design:type", Number)
], Wallet.prototype, "user_id", void 0);
__decorate([
    Column({ type: "decimal", precision: 12, scale: 2, default: 0 }),
    __metadata("design:type", Number)
], Wallet.prototype, "balance", void 0);
__decorate([
    Column({ type: "enum", enum: WalletStatus, default: WalletStatus.ACTIVE }),
    __metadata("design:type", String)
], Wallet.prototype, "status", void 0);
__decorate([
    CreateDateColumn(),
    __metadata("design:type", Date)
], Wallet.prototype, "created_at", void 0);
__decorate([
    UpdateDateColumn(),
    __metadata("design:type", Date)
], Wallet.prototype, "updated_at", void 0);
__decorate([
    DeleteDateColumn(),
    __metadata("design:type", Date)
], Wallet.prototype, "deleted_at", void 0);
__decorate([
    VersionColumn(),
    __metadata("design:type", Number)
], Wallet.prototype, "version", void 0);
Wallet = __decorate([
    Entity("wallets"),
    Check(`"balance" >= 0`)
], Wallet);
export { Wallet };
