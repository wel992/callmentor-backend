import { MigrationInterface, QueryRunner } from "typeorm";

export class AddOrderToServiceType1713492268058 implements MigrationInterface {
    name = 'AddOrderToServiceType1713492268058'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "service_type" ADD "order" int NOT NULL CONSTRAINT "DF_14f1b3f727848b087a59f42b673" DEFAULT 0`);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "service_type" DROP CONSTRAINT "DF_14f1b3f727848b087a59f42b673"`);
        await queryRunner.query(`ALTER TABLE "service_type" DROP COLUMN "order"`);
    }

}
