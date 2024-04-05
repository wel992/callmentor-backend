import { MigrationInterface, QueryRunner } from "typeorm";

export class EntitiesUpdate1712357262299 implements MigrationInterface {
    name = 'EntitiesUpdate1712357262299'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "mentor" DROP COLUMN "expertiseId"`);
        await queryRunner.query(`ALTER TABLE "mentor" DROP COLUMN "languageId"`);
        await queryRunner.query(`ALTER TABLE "mentee" DROP COLUMN "majorId"`);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "mentee" ADD "majorId" int`);
        await queryRunner.query(`ALTER TABLE "mentor" ADD "languageId" int`);
        await queryRunner.query(`ALTER TABLE "mentor" ADD "expertiseId" int`);
    }

}
