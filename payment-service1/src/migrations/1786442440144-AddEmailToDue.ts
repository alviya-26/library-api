import { MigrationInterface, QueryRunner } from "typeorm";

export class AddEmailToDue1786442440144 implements MigrationInterface {
    name = 'AddEmailToDue1786442440144'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "dues" ADD "user_email" character varying(70)`);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "dues" DROP COLUMN "user_email"`);
    }

}

/*
Migration: Generate
npm run migration:generate -- src/migrations/MigrationFileName

Migration: Run
npm run migration:run
*/