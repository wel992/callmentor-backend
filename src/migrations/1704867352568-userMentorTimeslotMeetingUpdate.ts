import { MigrationInterface, QueryRunner } from "typeorm";

export class UserMentorTimeslotMeetingUpdate1704867352568 implements MigrationInterface {
    name = 'UserMentorTimeslotMeetingUpdate1704867352568'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE \`timeslot\` DROP COLUMN \`isAvailable\``);
        await queryRunner.query(`ALTER TABLE \`meeting\` DROP COLUMN \`timeslotId\``);
        await queryRunner.query(`ALTER TABLE \`mentor\` ADD \`description\` longtext NOT NULL`);
        await queryRunner.query(`ALTER TABLE \`meeting\` ADD \`start\` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP`);
        await queryRunner.query(`ALTER TABLE \`meeting\` ADD \`end\` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP`);
        await queryRunner.query(`ALTER TABLE \`user\` CHANGE \`firstName\` \`firstName\` varchar(255) NULL`);
        await queryRunner.query(`ALTER TABLE \`user\` CHANGE \`lastName\` \`lastName\` varchar(255) NULL`);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE \`user\` CHANGE \`lastName\` \`lastName\` varchar(255) NOT NULL`);
        await queryRunner.query(`ALTER TABLE \`user\` CHANGE \`firstName\` \`firstName\` varchar(255) NOT NULL`);
        await queryRunner.query(`ALTER TABLE \`meeting\` DROP COLUMN \`end\``);
        await queryRunner.query(`ALTER TABLE \`meeting\` DROP COLUMN \`start\``);
        await queryRunner.query(`ALTER TABLE \`mentor\` DROP COLUMN \`description\``);
        await queryRunner.query(`ALTER TABLE \`meeting\` ADD \`timeslotId\` int NOT NULL`);
        await queryRunner.query(`ALTER TABLE \`timeslot\` ADD \`isAvailable\` tinyint NOT NULL DEFAULT '0'`);
    }

}
