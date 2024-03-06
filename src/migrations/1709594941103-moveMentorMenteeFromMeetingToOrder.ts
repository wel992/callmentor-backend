import { MigrationInterface, QueryRunner } from "typeorm";

export class MoveMentorMenteeFromMeetingToOrder1709594941103 implements MigrationInterface {
    name = 'MoveMentorMenteeFromMeetingToOrder1709594941103'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "order" DROP COLUMN "userId"`);
        await queryRunner.query(`ALTER TABLE "meeting" DROP COLUMN "mentorId"`);
        await queryRunner.query(`ALTER TABLE "meeting" DROP COLUMN "menteeId"`);
        await queryRunner.query(`ALTER TABLE "order" ADD "mentorId" int NOT NULL`);
        await queryRunner.query(`ALTER TABLE "order" ADD "menteeId" int NOT NULL`);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "order" DROP COLUMN "menteeId"`);
        await queryRunner.query(`ALTER TABLE "order" DROP COLUMN "mentorId"`);
        await queryRunner.query(`ALTER TABLE "meeting" ADD "menteeId" int NOT NULL`);
        await queryRunner.query(`ALTER TABLE "meeting" ADD "mentorId" int NOT NULL`);
        await queryRunner.query(`ALTER TABLE "order" ADD "userId" int NOT NULL`);
    }

}
