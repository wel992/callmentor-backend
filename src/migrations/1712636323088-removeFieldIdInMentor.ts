import { MigrationInterface, QueryRunner } from "typeorm";

export class RemoveFieldIdInMentor1712636323088 implements MigrationInterface {
    name = 'RemoveFieldIdInMentor1712636323088'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "mentor" DROP COLUMN "fieldId"`);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "mentor" ADD "fieldId" int`);
    }

}
