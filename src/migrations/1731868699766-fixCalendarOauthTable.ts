import { MigrationInterface, QueryRunner } from "typeorm";

export class FixCalendarOauthTable1731868699766 implements MigrationInterface {
    name = 'FixCalendarOauthTable1731868699766'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "calendar_oauth" DROP COLUMN "calendarType"`);
        await queryRunner.query(`ALTER TABLE "calendar_oauth" ADD "calendarType" int NOT NULL`);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "calendar_oauth" DROP COLUMN "calendarType"`);
        await queryRunner.query(`ALTER TABLE "calendar_oauth" ADD "calendarType" varchar(50) NOT NULL`);
    }

}
