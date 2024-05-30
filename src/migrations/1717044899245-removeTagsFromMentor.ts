import { MigrationInterface, QueryRunner } from "typeorm";

export class RemoveTagsFromMentor1717044899245 implements MigrationInterface {
    name = 'RemoveTagsFromMentor1717044899245'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "mentor" DROP COLUMN "tags"`);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "mentor" ADD "tags" nvarchar(255)`);
    }

}
