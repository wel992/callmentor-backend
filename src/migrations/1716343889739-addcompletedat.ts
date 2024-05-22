import { MigrationInterface, QueryRunner } from "typeorm";

export class Addcompletedat1716343889739 implements MigrationInterface {
    name = 'Addcompletedat1716343889739'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "mentor" ADD "tags" nvarchar(255)`);
        await queryRunner.query(`ALTER TABLE "order" ADD "completedAt" datetime`);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "order" DROP COLUMN "completedAt"`);
        await queryRunner.query(`ALTER TABLE "mentor" DROP COLUMN "tags"`);
    }

}
