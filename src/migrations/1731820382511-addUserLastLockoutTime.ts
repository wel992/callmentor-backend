import { MigrationInterface, QueryRunner } from "typeorm";

export class AddUserLastLockoutTime1731820382511 implements MigrationInterface {
    name = 'AddUserLastLockoutTime1731820382511'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "user" ADD "lastLockoutTime" datetime NOT NULL CONSTRAINT "DF_390caa9abd8ea33774eff8bcaf7" DEFAULT '2020-01-01'`);
        await queryRunner.query(`ALTER TABLE "resume" ALTER COLUMN "fileId" int NOT NULL`);
        await queryRunner.query(`ALTER TABLE "resume" ALTER COLUMN "menteeId" int NOT NULL`);
        await queryRunner.query(`ALTER TABLE "availability" ALTER COLUMN "mentorId" int NOT NULL`);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "availability" ALTER COLUMN "mentorId" int`);
        await queryRunner.query(`ALTER TABLE "resume" ALTER COLUMN "menteeId" int`);
        await queryRunner.query(`ALTER TABLE "resume" ALTER COLUMN "fileId" int`);
        await queryRunner.query(`ALTER TABLE "user" DROP CONSTRAINT "DF_390caa9abd8ea33774eff8bcaf7"`);
        await queryRunner.query(`ALTER TABLE "user" DROP COLUMN "lastLockoutTime"`);
    }

}
