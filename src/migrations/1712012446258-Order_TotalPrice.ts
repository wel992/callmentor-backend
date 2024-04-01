import { MigrationInterface, QueryRunner } from "typeorm";

export class OrderTotalPrice1712012446258 implements MigrationInterface {
    name = 'OrderTotalPrice1712012446258'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "order" ADD "totalPrice" decimal(10,2) NOT NULL CONSTRAINT "DF_a2286201097c12ba368c38c3cc8" DEFAULT 0`);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "order" DROP CONSTRAINT "DF_a2286201097c12ba368c38c3cc8"`);
        await queryRunner.query(`ALTER TABLE "order" DROP COLUMN "totalPrice"`);
    }

}
