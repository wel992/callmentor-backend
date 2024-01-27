import { MigrationInterface, QueryRunner } from "typeorm";

export class AddMentorReviewUpdateFile1706245107241 implements MigrationInterface {
    name = 'AddMentorReviewUpdateFile1706245107241'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`CREATE TABLE "mentor_review" ("id" int NOT NULL IDENTITY(1,1), "mentorId" int NOT NULL, "jobOfferId" int, "workPermitId" int, "workPermitTypeId" int, "createdAt" datetime2 NOT NULL CONSTRAINT "DF_2c0f891b9ffbbaf7b1b474adb16" DEFAULT getdate(), "updatedAt" datetime2 NOT NULL CONSTRAINT "DF_19963431204d167d640daffd304" DEFAULT getdate(), "deletedAt" datetime2, CONSTRAINT "PK_e4ab2cdb1c47c0fb612714c5d2e" PRIMARY KEY ("id"))`);
        await queryRunner.query(`ALTER TABLE "mentor" DROP COLUMN "jobOfferId"`);
        await queryRunner.query(`ALTER TABLE "mentor" DROP COLUMN "workPermitId"`);
        await queryRunner.query(`ALTER TABLE "mentor" DROP COLUMN "workPermitTypeId"`);
        await queryRunner.query(`ALTER TABLE "file" ADD "type" nvarchar(255) NOT NULL CONSTRAINT "DF_65593ce703593144d5a8f5fddff" DEFAULT 'text'`);
        await queryRunner.query(`ALTER TABLE "file" ADD "isPrivate" bit NOT NULL CONSTRAINT "DF_69d5d5ff301f40d51607d01f54b" DEFAULT 0`);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "file" DROP CONSTRAINT "DF_69d5d5ff301f40d51607d01f54b"`);
        await queryRunner.query(`ALTER TABLE "file" DROP COLUMN "isPrivate"`);
        await queryRunner.query(`ALTER TABLE "file" DROP CONSTRAINT "DF_65593ce703593144d5a8f5fddff"`);
        await queryRunner.query(`ALTER TABLE "file" DROP COLUMN "type"`);
        await queryRunner.query(`ALTER TABLE "mentor" ADD "workPermitTypeId" int`);
        await queryRunner.query(`ALTER TABLE "mentor" ADD "workPermitId" int`);
        await queryRunner.query(`ALTER TABLE "mentor" ADD "jobOfferId" int`);
        await queryRunner.query(`DROP TABLE "mentor_review"`);
    }

}
