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
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "mentor_review" DROP COLUMN "proofOfEmploymentTypeId"`);
        await queryRunner.query(`ALTER TABLE "notification" DROP CONSTRAINT "DF_080ab397c379af09b9d2169e5bd"`);
        await queryRunner.query(`ALTER TABLE "notification" DROP COLUMN "isRead"`);
        await queryRunner.query(`ALTER TABLE "mentor" DROP COLUMN "jobTitle"`);
        await queryRunner.query(`ALTER TABLE "mentor_review" ADD "workPermitTypeId" int`);
        await queryRunner.query(`ALTER TABLE "mentor_review" ADD "workPermitId" int`);
        await queryRunner.query(`DROP TABLE "proof_of_employment_type"`);
    }

}
