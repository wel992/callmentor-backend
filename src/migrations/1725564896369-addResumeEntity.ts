import { MigrationInterface, QueryRunner } from "typeorm";

export class AddResumeEntity1725564896369 implements MigrationInterface {
    name = 'AddResumeEntity1725564896369'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`CREATE TABLE "resume" ("id" int NOT NULL IDENTITY(1,1), "jobTitle" nvarchar(255), "createdAt" datetime2 NOT NULL CONSTRAINT "DF_51327c8fbdc97265cefc1294a36" DEFAULT getdate(), "updatedAt" datetime2 NOT NULL CONSTRAINT "DF_9e32fb712725481d113dd0a7605" DEFAULT getdate(), "deletedAt" datetime2, "fileId" int, "menteeId" int, CONSTRAINT "PK_7ff05ea7599e13fac01ac812e48" PRIMARY KEY ("id"))`);
        await queryRunner.query(`ALTER TABLE "availability" ALTER COLUMN "mentorId" int NOT NULL`);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "availability" ALTER COLUMN "mentorId" int`);
        await queryRunner.query(`DROP TABLE "resume"`);
    }

}
