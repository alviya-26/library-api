var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, UpdateDateColumn } from "typeorm";
export var DueStatus;
(function (DueStatus) {
    DueStatus["UNPAID"] = "UNPAID";
    DueStatus["PAID"] = "PAID";
    DueStatus["ERROR"] = "ERROR";
})(DueStatus || (DueStatus = {}));
let Due = class Due {
    due_id;
    user_id;
    user_email;
    loan_id;
    amount;
    status;
    date_of_payment;
    issued_by;
    created_at;
    updated_at;
};
__decorate([
    PrimaryGeneratedColumn("uuid"),
    __metadata("design:type", String)
], Due.prototype, "due_id", void 0);
__decorate([
    Column({ type: "integer" }),
    __metadata("design:type", Number)
], Due.prototype, "user_id", void 0);
__decorate([
    Column({ type: "varchar", length: 70, nullable: true }),
    __metadata("design:type", String)
], Due.prototype, "user_email", void 0);
__decorate([
    Column({ type: "integer" }),
    __metadata("design:type", Number)
], Due.prototype, "loan_id", void 0);
__decorate([
    Column({ type: "decimal", precision: 12, scale: 2 }),
    __metadata("design:type", Number)
], Due.prototype, "amount", void 0);
__decorate([
    Column({ type: "enum", enum: DueStatus, default: DueStatus.UNPAID }),
    __metadata("design:type", String)
], Due.prototype, "status", void 0);
__decorate([
    Column({ type: "timestamp", nullable: true }),
    __metadata("design:type", Date)
], Due.prototype, "date_of_payment", void 0);
__decorate([
    Column({ type: "integer", nullable: true }) // from user table
    ,
    __metadata("design:type", Number)
], Due.prototype, "issued_by", void 0);
__decorate([
    CreateDateColumn(),
    __metadata("design:type", Date)
], Due.prototype, "created_at", void 0);
__decorate([
    UpdateDateColumn(),
    __metadata("design:type", Date)
], Due.prototype, "updated_at", void 0);
Due = __decorate([
    Entity("dues")
], Due);
export { Due };
