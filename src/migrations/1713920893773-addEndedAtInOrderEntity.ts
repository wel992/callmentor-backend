import { MigrationInterface, QueryRunner } from "typeorm";

export class AddEndedAtInOrderEntity1713920893773 implements MigrationInterface {
    name = 'AddEndedAtInOrderEntity1713920893773'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "order" ADD "endedAt" datetime`);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "order" DROP COLUMN "endedAt"`);
    }

}
