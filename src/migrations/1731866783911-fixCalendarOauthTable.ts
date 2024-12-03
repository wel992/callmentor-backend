import { MigrationInterface, QueryRunner } from "typeorm";

export class FixCalendarOauthTable1731866783911 implements MigrationInterface {
    name = 'FixCalendarOauthTable1731866783911'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "calendar_oauth" DROP COLUMN "calendarType"`);
        await queryRunner.query(`ALTER TABLE "calendar_oauth" ADD "calendarType" varchar(50) NOT NULL`);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "calendar_oauth" DROP COLUMN "calendarType"`);
        await queryRunner.query(`ALTER TABLE "calendar_oauth" ADD "calendarType" int NOT NULL`);
    }

}
