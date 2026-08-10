import type { MigrationInterface, QueryRunner } from "typeorm";

export class AddDueIdToLoan1785906448649 implements MigrationInterface {
    name = 'AddDueIdToLoan1785906448649'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "loan" ADD "due_id" uuid`);
        await queryRunner.query(`ALTER TABLE "loan" ADD "created_at" TIMESTAMP WITH TIME ZONE DEFAULT now()`);
        await queryRunner.query(`ALTER TABLE "loan" ADD "updated_at" TIMESTAMP WITH TIME ZONE DEFAULT now()`);
        await queryRunner.query(`ALTER TYPE "public"."loan_status_enum" ADD VALUE 'Awaiting_Payment'`);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`CREATE TYPE "public"."loan_status_enum_old" AS ENUM('Issued', 'Returned', 'Overdue')`);
        await queryRunner.query(`ALTER TABLE "loan" ALTER COLUMN "status" TYPE "public"."loan_status_enum_old" USING "status"::"text"::"public"."loan_status_enum_old"`);
        await queryRunner.query(`DROP TYPE "public"."loan_status_enum"`);
        await queryRunner.query(`ALTER TYPE "public"."loan_status_enum_old" RENAME TO "loan_status_enum"`);
        await queryRunner.query(`ALTER TABLE "loan" DROP COLUMN "updated_at"`);
        await queryRunner.query(`ALTER TABLE "loan" DROP COLUMN "created_at"`);
        await queryRunner.query(`ALTER TABLE "loan" DROP COLUMN "due_id"`);
    }

}
