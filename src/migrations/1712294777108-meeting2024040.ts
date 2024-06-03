import { MigrationInterface, QueryRunner } from "typeorm";

export class Meeting20240401712294777108 implements MigrationInterface {
    name = 'Meeting20240401712294777108'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`CREATE TABLE "major" ("id" int NOT NULL IDENTITY(1,1), "name" nvarchar(255) NOT NULL, "createdAt" datetime2 NOT NULL CONSTRAINT "DF_78635946faf4e802687b85940fc" DEFAULT getdate(), "updatedAt" datetime2 NOT NULL CONSTRAINT "DF_fb1eefee93546fe6670610f0020" DEFAULT getdate(), "deletedAt" datetime2, CONSTRAINT "PK_00341ff87e17ae50751c5da05ad" PRIMARY KEY ("id"))`);
        await queryRunner.query(`CREATE TABLE "education" ("id" int NOT NULL IDENTITY(1,1), "userId" int NOT NULL, "schoolId" int, "degreeId" int, "majorId" int, "startDate" datetime NOT NULL, "endDate" datetime NOT NULL, "description" varchar(5000), "createdAt" datetime2 NOT NULL CONSTRAINT "DF_b2d9190f200a60875028f37540c" DEFAULT getdate(), "updatedAt" datetime2 NOT NULL CONSTRAINT "DF_3e4cfc253b3ee8aee22db484f31" DEFAULT getdate(), "deletedAt" datetime2, CONSTRAINT "PK_bf3d38701b3030a8ad634d43bd6" PRIMARY KEY ("id"))`);
        await queryRunner.query(`CREATE TABLE "job_type" ("id" int NOT NULL IDENTITY(1,1), "name" nvarchar(255) NOT NULL, "createdAt" datetime2 NOT NULL CONSTRAINT "DF_4c07c1e488322503c2d6176c3e2" DEFAULT getdate(), "updatedAt" datetime2 NOT NULL CONSTRAINT "DF_1fe9ddbb05f03464febb185a63a" DEFAULT getdate(), "deletedAt" datetime2, CONSTRAINT "PK_13b38a9d511c0277d156d0b83b0" PRIMARY KEY ("id"))`);
        await queryRunner.query(`CREATE TABLE "experience" ("id" int NOT NULL IDENTITY(1,1), "userId" int NOT NULL, "company" nvarchar(255), "startDate" datetime NOT NULL, "endDate" datetime NOT NULL, "description" varchar(5000), "createdAt" datetime2 NOT NULL CONSTRAINT "DF_6c877ea5cde3c4bd44a6edc0d80" DEFAULT getdate(), "updatedAt" datetime2 NOT NULL CONSTRAINT "DF_509ca8b3a153415283ae698dbe7" DEFAULT getdate(), "deletedAt" datetime2, "jobTypeId" int, CONSTRAINT "PK_5e8d5a534100e1b17ee2efa429a" PRIMARY KEY ("id"))`);
        await queryRunner.query(`CREATE TABLE "expertise" ("id" int NOT NULL IDENTITY(1,1), "name" nvarchar(255) NOT NULL, "createdAt" datetime2 NOT NULL CONSTRAINT "DF_f4938f1a70e5557abaeb96100d1" DEFAULT getdate(), "updatedAt" datetime2 NOT NULL CONSTRAINT "DF_71bfe0129f1d9ccfee784c712d5" DEFAULT getdate(), "deletedAt" datetime2, CONSTRAINT "PK_0c1f773f9419573f6bc37eebb7f" PRIMARY KEY ("id"))`);
        await queryRunner.query(`CREATE TABLE "language" ("id" int NOT NULL IDENTITY(1,1), "name" nvarchar(255) NOT NULL, "createdAt" datetime2 NOT NULL CONSTRAINT "DF_91b11aa23688a5a635528785a43" DEFAULT getdate(), "updatedAt" datetime2 NOT NULL CONSTRAINT "DF_a00278b697cfac4e3692ad8542c" DEFAULT getdate(), "deletedAt" datetime2, CONSTRAINT "PK_cc0a99e710eb3733f6fb42b1d4c" PRIMARY KEY ("id"))`);
        await queryRunner.query(`ALTER TABLE "mentor" ADD "expertiseId" int`);
        await queryRunner.query(`ALTER TABLE "mentor" ADD "languageId" int`);
        await queryRunner.query(`ALTER TABLE "mentor" ADD "jobTypeId" int`);
        await queryRunner.query(`ALTER TABLE "mentee" ADD "majorId" int`);
        await queryRunner.query(`ALTER TABLE "order" ADD "review" varchar(5000)`);
        await queryRunner.query(`insert into job_type (name) values ('Full Time Employee')`);
        await queryRunner.query(`insert into job_type (name) values ('Co-op/Intern/Part-Time')`);
        await queryRunner.query(`insert into job_type (name) values ('Volunteer')`);
        await queryRunner.query(`insert into job_type (name) values ('Contractor')`);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "order" DROP COLUMN "review"`);
        await queryRunner.query(`ALTER TABLE "mentee" DROP COLUMN "majorId"`);
        await queryRunner.query(`ALTER TABLE "mentor" DROP COLUMN "jobTypeId"`);
        await queryRunner.query(`ALTER TABLE "mentor" DROP COLUMN "languageId"`);
        await queryRunner.query(`ALTER TABLE "mentor" DROP COLUMN "expertiseId"`);
        await queryRunner.query(`DROP TABLE "language"`);
        await queryRunner.query(`DROP TABLE "expertise"`);
        await queryRunner.query(`DROP TABLE "experience"`);
        await queryRunner.query(`DROP TABLE "job_type"`);
        await queryRunner.query(`DROP TABLE "education"`);
        await queryRunner.query(`DROP TABLE "major"`);
    }

}
