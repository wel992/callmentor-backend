import { MigrationInterface, QueryRunner } from "typeorm";

export class UpdateTimeSlot1715130865730 implements MigrationInterface {
    name = 'UpdateTimeSlot1715130865730'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "timeslot" DROP CONSTRAINT "DF_342977abc579faceab33a003266"`);
        await queryRunner.query(`ALTER TABLE "timeslot" DROP COLUMN "end"`);
        await queryRunner.query(`ALTER TABLE "timeslot" ADD "isAvailable" bit NOT NULL CONSTRAINT "DF_c95f778ac1627db3438375fe829" DEFAULT 1`);
        await queryRunner.query(`ALTER TABLE "timeslot" ALTER COLUMN "start" datetime`);
        await queryRunner.query(`ALTER TABLE "timeslot" DROP CONSTRAINT "DF_aefdd77015fad31e887b1b14ace"`);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "timeslot" ADD CONSTRAINT "DF_aefdd77015fad31e887b1b14ace" DEFAULT getdate() FOR "start"`);
        await queryRunner.query(`ALTER TABLE "timeslot" ALTER COLUMN "start" datetime NOT NULL`);
        await queryRunner.query(`ALTER TABLE "timeslot" DROP CONSTRAINT "DF_c95f778ac1627db3438375fe829"`);
        await queryRunner.query(`ALTER TABLE "timeslot" DROP COLUMN "isAvailable"`);
        await queryRunner.query(`ALTER TABLE "timeslot" ADD "end" datetime NOT NULL`);
        await queryRunner.query(`ALTER TABLE "timeslot" ADD CONSTRAINT "DF_342977abc579faceab33a003266" DEFAULT getdate() FOR "end"`);
    }

}
