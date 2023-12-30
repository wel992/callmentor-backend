import { MigrationInterface, QueryRunner } from "typeorm";

export class AddIsAvailableToTimeslot1703571821224 implements MigrationInterface {
    name = 'AddIsAvailableToTimeslot1703571821224'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE \`timeslot\` ADD \`isAvailable\` tinyint NOT NULL DEFAULT 0`);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE \`timeslot\` DROP COLUMN \`isAvailable\``);
    }

}
