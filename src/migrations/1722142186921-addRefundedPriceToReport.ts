import { MigrationInterface, QueryRunner } from "typeorm";

export class AddRefundedPriceToReport1722142186921 implements MigrationInterface {
    name = 'AddRefundedPriceToReport1722142186921'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "report" ADD "refundedPrice" decimal(10,2) NOT NULL CONSTRAINT "DF_8dbe8fdcde221cec457d6a821dd" DEFAULT 0`);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "report" DROP CONSTRAINT "DF_8dbe8fdcde221cec457d6a821dd"`);
        await queryRunner.query(`ALTER TABLE "report" DROP COLUMN "refundedPrice"`);
    }

}
