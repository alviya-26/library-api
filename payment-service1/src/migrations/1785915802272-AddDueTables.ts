import { MigrationInterface, QueryRunner } from "typeorm";

export class AddDueTables1785915802272 implements MigrationInterface {
    name = 'AddDueTables1785915802272'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`CREATE TYPE "public"."wallets_status_enum" AS ENUM('ACTIVE', 'PASSIVE')`);
        await queryRunner.query(`CREATE TABLE "wallets" ("wallet_id" SERIAL NOT NULL, "user_id" integer NOT NULL, "balance" numeric(12,2) NOT NULL DEFAULT '0', "status" "public"."wallets_status_enum" NOT NULL DEFAULT 'ACTIVE', "created_at" TIMESTAMP NOT NULL DEFAULT now(), "updated_at" TIMESTAMP NOT NULL DEFAULT now(), "deleted_at" TIMESTAMP, "version" integer NOT NULL, CONSTRAINT "UQ_92558c08091598f7a4439586cda" UNIQUE ("user_id"), CONSTRAINT "CHK_85653df8d42151cc73643e0534" CHECK ("balance" >= 0), CONSTRAINT "PK_c1cf06e248522005c350032ee3b" PRIMARY KEY ("wallet_id"))`);
        await queryRunner.query(`CREATE TYPE "public"."dues_status_enum" AS ENUM('UNPAID', 'PAID', 'ERROR')`);
        await queryRunner.query(`CREATE TABLE "dues" ("due_id" uuid NOT NULL DEFAULT uuid_generate_v4(), "user_id" integer NOT NULL, "loan_id" integer NOT NULL, "amount" numeric(12,2) NOT NULL, "status" "public"."dues_status_enum" NOT NULL DEFAULT 'UNPAID', "date_of_payment" TIMESTAMP, "issued_by" integer, "created_at" TIMESTAMP NOT NULL DEFAULT now(), "updated_at" TIMESTAMP NOT NULL DEFAULT now(), CONSTRAINT "PK_660e8c6a0f08968dc98018fbfe8" PRIMARY KEY ("due_id"))`);
        await queryRunner.query(`CREATE TABLE "outbox_events" ("id" SERIAL NOT NULL, "topic" character varying NOT NULL, "payload" jsonb NOT NULL, "status" character varying NOT NULL DEFAULT 'PENDING', "created_at" TIMESTAMP NOT NULL DEFAULT now(), CONSTRAINT "PK_6689a16c00d09b8089f6237f1d2" PRIMARY KEY ("id"))`);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`DROP TABLE "outbox_events"`);
        await queryRunner.query(`DROP TABLE "dues"`);
        await queryRunner.query(`DROP TYPE "public"."dues_status_enum"`);
        await queryRunner.query(`DROP TABLE "wallets"`);
        await queryRunner.query(`DROP TYPE "public"."wallets_status_enum"`);
    }

}
