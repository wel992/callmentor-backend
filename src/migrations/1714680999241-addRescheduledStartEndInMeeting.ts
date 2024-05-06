import { MigrationInterface, QueryRunner } from "typeorm";

export class AddRescheduledStartEndInMeeting1714680999241 implements MigrationInterface {
    name = 'AddRescheduledStartEndInMeeting1714680999241'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "meeting" ADD "rescheduledStart" datetime`);
        await queryRunner.query(`ALTER TABLE "meeting" ADD "rescheduledEnd" datetime`);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "meeting" DROP COLUMN "rescheduledEnd"`);
        await queryRunner.query(`ALTER TABLE "meeting" DROP COLUMN "rescheduledStart"`);
    }

}
