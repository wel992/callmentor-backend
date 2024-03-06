import { MigrationInterface, QueryRunner } from "typeorm";

export class AddIsAvailableInService1709596352535 implements MigrationInterface {
    name = 'AddIsAvailableInService1709596352535'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "service" ADD "isAvailable" bit NOT NULL CONSTRAINT "DF_5b7f3b6e0b9626ce1a994d0efea" DEFAULT 0`);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "service" DROP CONSTRAINT "DF_5b7f3b6e0b9626ce1a994d0efea"`);
        await queryRunner.query(`ALTER TABLE "service" DROP COLUMN "isAvailable"`);
    }

}
