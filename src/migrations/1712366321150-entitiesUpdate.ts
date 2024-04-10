import { MigrationInterface, QueryRunner } from "typeorm";

export class EntitiesUpdate1712366321150 implements MigrationInterface {
    name = 'EntitiesUpdate1712366321150'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`CREATE TABLE "education_major_major" ("educationId" int NOT NULL, "majorId" int NOT NULL, CONSTRAINT "PK_5ce59f187e267aef7c3d17a6260" PRIMARY KEY ("educationId", "majorId"))`);
        await queryRunner.query(`CREATE INDEX "IDX_d28ec2063f79e9447195908eb3" ON "education_major_major" ("educationId") `);
        await queryRunner.query(`CREATE INDEX "IDX_c3d94a07efa8878b9d182f3615" ON "education_major_major" ("majorId") `);
        await queryRunner.query(`ALTER TABLE "education" DROP COLUMN "majorId"`);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "education" ADD "majorId" int`);
        await queryRunner.query(`DROP INDEX "IDX_c3d94a07efa8878b9d182f3615" ON "education_major_major"`);
        await queryRunner.query(`DROP INDEX "IDX_d28ec2063f79e9447195908eb3" ON "education_major_major"`);
        await queryRunner.query(`DROP TABLE "education_major_major"`);
    }

}
