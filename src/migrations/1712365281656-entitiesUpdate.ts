import { MigrationInterface, QueryRunner } from "typeorm";

export class EntitiesUpdate1712365281656 implements MigrationInterface {
    name = 'EntitiesUpdate1712365281656'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`EXEC sp_rename "call-mentor.dbo.education.majorsId", "majorId"`);
        await queryRunner.query(`CREATE TABLE "mentor_expertise_expertise" ("mentorId" int NOT NULL, "expertiseId" int NOT NULL, CONSTRAINT "PK_703683e6f55fcd63699f69edd5f" PRIMARY KEY ("mentorId", "expertiseId"))`);
        await queryRunner.query(`CREATE INDEX "IDX_42f4284e5d6cdb53ba0fad35ce" ON "mentor_expertise_expertise" ("mentorId") `);
        await queryRunner.query(`CREATE INDEX "IDX_e71f68274d9c248ccce4e724a2" ON "mentor_expertise_expertise" ("expertiseId") `);
        await queryRunner.query(`CREATE TABLE "mentor_language_language" ("mentorId" int NOT NULL, "languageId" int NOT NULL, CONSTRAINT "PK_1fb2383c1f954f9557087bef69a" PRIMARY KEY ("mentorId", "languageId"))`);
        await queryRunner.query(`CREATE INDEX "IDX_78bbeaa30f1f4703efa63aaab2" ON "mentor_language_language" ("mentorId") `);
        await queryRunner.query(`CREATE INDEX "IDX_35269eb0036e78601b8d9d6852" ON "mentor_language_language" ("languageId") `);
        await queryRunner.query(`CREATE TABLE "mentee_major_major" ("menteeId" int NOT NULL, "majorId" int NOT NULL, CONSTRAINT "PK_6237235549b9a4fcceee3a63b07" PRIMARY KEY ("menteeId", "majorId"))`);
        await queryRunner.query(`CREATE INDEX "IDX_5de1e966fa19a1f0a6bb548bda" ON "mentee_major_major" ("menteeId") `);
        await queryRunner.query(`CREATE INDEX "IDX_4abb318fe762486f8113695381" ON "mentee_major_major" ("majorId") `);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`DROP INDEX "IDX_4abb318fe762486f8113695381" ON "mentee_major_major"`);
        await queryRunner.query(`DROP INDEX "IDX_5de1e966fa19a1f0a6bb548bda" ON "mentee_major_major"`);
        await queryRunner.query(`DROP TABLE "mentee_major_major"`);
        await queryRunner.query(`DROP INDEX "IDX_35269eb0036e78601b8d9d6852" ON "mentor_language_language"`);
        await queryRunner.query(`DROP INDEX "IDX_78bbeaa30f1f4703efa63aaab2" ON "mentor_language_language"`);
        await queryRunner.query(`DROP TABLE "mentor_language_language"`);
        await queryRunner.query(`DROP INDEX "IDX_e71f68274d9c248ccce4e724a2" ON "mentor_expertise_expertise"`);
        await queryRunner.query(`DROP INDEX "IDX_42f4284e5d6cdb53ba0fad35ce" ON "mentor_expertise_expertise"`);
        await queryRunner.query(`DROP TABLE "mentor_expertise_expertise"`);
        await queryRunner.query(`EXEC sp_rename "call-mentor.dbo.education.majorId", "majorsId"`);
    }

}
