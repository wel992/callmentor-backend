import { MigrationInterface, QueryRunner } from "typeorm";

export class AddPriceInService1710825002087 implements MigrationInterface {
    name = 'AddPriceInService1710825002087'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "service" ADD "price" decimal(10,2) NOT NULL CONSTRAINT "DF_2763f86c4e9fe260434928cc07b" DEFAULT 0`);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "service" DROP CONSTRAINT "DF_2763f86c4e9fe260434928cc07b"`);
        await queryRunner.query(`ALTER TABLE "service" DROP COLUMN "price"`);
    }

}
