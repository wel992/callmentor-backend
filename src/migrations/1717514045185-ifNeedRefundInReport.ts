import { MigrationInterface, QueryRunner } from "typeorm";

export class IfNeedRefundInReport1717514045185 implements MigrationInterface {
    name = 'IfNeedRefundInReport1717514045185'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "report" ADD "ifNeedRefund" bit NOT NULL CONSTRAINT "DF_7383ddf120c960577636c9fbf51" DEFAULT 0`);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "report" DROP CONSTRAINT "DF_7383ddf120c960577636c9fbf51"`);
        await queryRunner.query(`ALTER TABLE "report" DROP COLUMN "ifNeedRefund"`);
    }

}
