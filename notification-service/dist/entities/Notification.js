var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn } from "typeorm";
export var NotificationStatus;
(function (NotificationStatus) {
    NotificationStatus["SENT"] = "SENT";
    NotificationStatus["FAILED"] = "FAILED";
})(NotificationStatus || (NotificationStatus = {}));
export var NotificationType;
(function (NotificationType) {
    NotificationType["DUE_CREATED"] = "DUE_CREATED";
    NotificationType["DUE_PAID"] = "DUE_PAID";
})(NotificationType || (NotificationType = {}));
let Notification = class Notification {
    id;
    userId;
    type;
    recipientEmail;
    subject;
    messageBody;
    status;
    errorMessage;
    createdAt;
};
__decorate([
    PrimaryGeneratedColumn("uuid"),
    __metadata("design:type", String)
], Notification.prototype, "id", void 0);
__decorate([
    Column({ type: "int" }),
    __metadata("design:type", Number)
], Notification.prototype, "userId", void 0);
__decorate([
    Column({ type: "enum", enum: NotificationType }),
    __metadata("design:type", String)
], Notification.prototype, "type", void 0);
__decorate([
    Column({ type: "varchar", length: 255 }),
    __metadata("design:type", String)
], Notification.prototype, "recipientEmail", void 0);
__decorate([
    Column({ type: "varchar", length: 255 }),
    __metadata("design:type", String)
], Notification.prototype, "subject", void 0);
__decorate([
    Column({ type: "text" }),
    __metadata("design:type", String)
], Notification.prototype, "messageBody", void 0);
__decorate([
    Column({ type: "enum", enum: NotificationStatus }),
    __metadata("design:type", String)
], Notification.prototype, "status", void 0);
__decorate([
    Column({ type: "text", nullable: true }),
    __metadata("design:type", String)
], Notification.prototype, "errorMessage", void 0);
__decorate([
    CreateDateColumn(),
    __metadata("design:type", Date)
], Notification.prototype, "createdAt", void 0);
Notification = __decorate([
    Entity("notifications")
], Notification);
export { Notification };
