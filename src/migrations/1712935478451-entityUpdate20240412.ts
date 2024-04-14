import { MigrationInterface, QueryRunner } from "typeorm";

export class EntityUpdate202404121712935478451 implements MigrationInterface {
    name = 'EntityUpdate202404121712935478451'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`CREATE TABLE "proof_of_employment_type" ("id" int NOT NULL IDENTITY(1,1), "name" nvarchar(255) NOT NULL, "createdAt" datetime2 NOT NULL CONSTRAINT "DF_1aad531b96dc6698c3a27fa5da2" DEFAULT getdate(), "updatedAt" datetime2 NOT NULL CONSTRAINT "DF_52d1bec20c92822c03f5e661c20" DEFAULT getdate(), "deletedAt" datetime2, CONSTRAINT "PK_fc3bbc0439b7af0ba348cab88ba" PRIMARY KEY ("id"))`);
        await queryRunner.query(`ALTER TABLE "mentor_review" DROP COLUMN "workPermitId"`);
        await queryRunner.query(`ALTER TABLE "mentor_review" DROP COLUMN "workPermitTypeId"`);
        await queryRunner.query(`ALTER TABLE "mentor" ADD "jobTitle" nvarchar(255)`);
        await queryRunner.query(`ALTER TABLE "notification" ADD "isRead" bit NOT NULL CONSTRAINT "DF_080ab397c379af09b9d2169e5bd" DEFAULT 0`);
        await queryRunner.query(`ALTER TABLE "mentor_review" ADD "proofOfEmploymentTypeId" int`);
        await queryRunner.query(`insert into proof_of_employment_type (name) values ('Job Offer')`);
        await queryRunner.query(`insert into proof_of_employment_type (name) values ('Employment Letter')`);
        await queryRunner.query(`DROP TABLE "mentor_job_title_job_title"`);
        await queryRunner.query(`DROP TABLE "work_permit_type"`);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "mentor_review" DROP COLUMN "proofOfEmploymentTypeId"`);
        await queryRunner.query(`ALTER TABLE "notification" DROP CONSTRAINT "DF_080ab397c379af09b9d2169e5bd"`);
        await queryRunner.query(`ALTER TABLE "notification" DROP COLUMN "isRead"`);
        await queryRunner.query(`ALTER TABLE "mentor" DROP COLUMN "jobTitle"`);
        await queryRunner.query(`ALTER TABLE "mentor_review" ADD "workPermitTypeId" int`);
        await queryRunner.query(`ALTER TABLE "mentor_review" ADD "workPermitId" int`);
        await queryRunner.query(`DROP TABLE "proof_of_employment_type"`);
        await queryRunner.query(`CREATE TABLE "mentor_job_title_job_title" ("mentorId" int NOT NULL, "jobTitleId" int NOT NULL, CONSTRAINT "PK_80eba03dd47a04bde2280cb261f" PRIMARY KEY ("mentorId", "jobTitleId"))`);
        await queryRunner.query(`CREATE TABLE "work_permit_type" ("id" int NOT NULL IDENTITY(1,1), "name" nvarchar(255) NOT NULL, "createdAt" datetime2 NOT NULL CONSTRAINT "DF_3260679b58bdd2ac6d301f294e2" DEFAULT getdate(), "updatedAt" datetime2 NOT NULL CONSTRAINT "DF_e77f417a614904eca9c1bbbb9be" DEFAULT getdate(), "deletedAt" datetime2, CONSTRAINT "PK_96e59bec4c2b8229db9935c6dea" PRIMARY KEY ("id"))`);
        await queryRunner.query(`insert into work_permit_type (name) values ('Work Permit')`);
        await queryRunner.query(`insert into work_permit_type (name) values ('Permanent Resident')`);
        await queryRunner.query(`insert into work_permit_type (name) values ('Citizen')`);
    }

}
