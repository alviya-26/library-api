export class AddEmailToDue1786442440144 {
    name = 'AddEmailToDue1786442440144';
    async up(queryRunner) {
        await queryRunner.query(`ALTER TABLE "dues" ADD "user_email" character varying(70)`);
    }
    async down(queryRunner) {
        await queryRunner.query(`ALTER TABLE "dues" DROP COLUMN "user_email"`);
    }
}
/*
Migration: Generate
npm run migration:generate -- src/migrations/MigrationFileName

Migration: Run
npm run migration:run
*/ 
