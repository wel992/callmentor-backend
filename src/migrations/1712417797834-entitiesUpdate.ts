import { MigrationInterface, QueryRunner } from "typeorm";

export class EntitiesUpdate1712417797834 implements MigrationInterface {
    name = 'EntitiesUpdate1712417797834'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`CREATE TABLE "experience_job_title_job_title" ("experienceId" int NOT NULL, "jobTitleId" int NOT NULL, CONSTRAINT "PK_5589c45e0f219b1500a46b34d25" PRIMARY KEY ("experienceId", "jobTitleId"))`);
        await queryRunner.query(`CREATE INDEX "IDX_e484def046fb6834ada9c22d98" ON "experience_job_title_job_title" ("experienceId") `);
        await queryRunner.query(`CREATE INDEX "IDX_66b9668d21c43d26919cac7553" ON "experience_job_title_job_title" ("jobTitleId") `);
        await queryRunner.query(`CREATE TABLE "mentor_job_title_job_title" ("mentorId" int NOT NULL, "jobTitleId" int NOT NULL, CONSTRAINT "PK_80eba03dd47a04bde2280cb261f" PRIMARY KEY ("mentorId", "jobTitleId"))`);
        await queryRunner.query(`CREATE INDEX "IDX_2c1ca70d1cfee24393fb60a1b7" ON "mentor_job_title_job_title" ("mentorId") `);
        await queryRunner.query(`CREATE INDEX "IDX_849afbfdaec2f8af7d71272a78" ON "mentor_job_title_job_title" ("jobTitleId") `);
        await queryRunner.query(`CREATE TABLE "mentor_field_field" ("mentorId" int NOT NULL, "fieldId" int NOT NULL, CONSTRAINT "PK_3e5950d7ab923aa1042ea1b409a" PRIMARY KEY ("mentorId", "fieldId"))`);
        await queryRunner.query(`CREATE INDEX "IDX_05b92ad19b0eb1e0399e764855" ON "mentor_field_field" ("mentorId") `);
        await queryRunner.query(`CREATE INDEX "IDX_7ef033e6da5effeeb8eae2dd74" ON "mentor_field_field" ("fieldId") `);
        await queryRunner.query(`ALTER TABLE "mentor" DROP COLUMN "jobTitleId"`);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "mentor" ADD "jobTitleId" int`);
        await queryRunner.query(`DROP INDEX "IDX_7ef033e6da5effeeb8eae2dd74" ON "mentor_field_field"`);
        await queryRunner.query(`DROP INDEX "IDX_05b92ad19b0eb1e0399e764855" ON "mentor_field_field"`);
        await queryRunner.query(`DROP TABLE "mentor_field_field"`);
        await queryRunner.query(`DROP INDEX "IDX_849afbfdaec2f8af7d71272a78" ON "mentor_job_title_job_title"`);
        await queryRunner.query(`DROP INDEX "IDX_2c1ca70d1cfee24393fb60a1b7" ON "mentor_job_title_job_title"`);
        await queryRunner.query(`DROP TABLE "mentor_job_title_job_title"`);
        await queryRunner.query(`DROP INDEX "IDX_66b9668d21c43d26919cac7553" ON "experience_job_title_job_title"`);
        await queryRunner.query(`DROP INDEX "IDX_e484def046fb6834ada9c22d98" ON "experience_job_title_job_title"`);
        await queryRunner.query(`DROP TABLE "experience_job_title_job_title"`);
    }

}
