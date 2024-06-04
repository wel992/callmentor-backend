import { MigrationInterface, QueryRunner } from "typeorm";

export class MakeExperienceEducationEndDateNullable1717470902691 implements MigrationInterface {
    name = 'MakeExperienceEducationEndDateNullable1717470902691'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "education" ALTER COLUMN "endDate" datetime`);
        await queryRunner.query(`ALTER TABLE "experience" ALTER COLUMN "endDate" datetime`);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "experience" ALTER COLUMN "endDate" datetime NOT NULL`);
        await queryRunner.query(`ALTER TABLE "education" ALTER COLUMN "endDate" datetime NOT NULL`);
    }

}
