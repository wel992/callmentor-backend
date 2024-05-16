import { MigrationInterface, QueryRunner } from "typeorm";

export class AddifProvideReferral1715822521580 implements MigrationInterface {
    name = 'AddifProvideReferral1715822521580'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "mentor" ADD "ifProvideReferral" bit NOT NULL CONSTRAINT "DF_9d667fbbb2cde378b3d999a0c04" DEFAULT 0`);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "mentor" DROP CONSTRAINT "DF_9d667fbbb2cde378b3d999a0c04"`);
        await queryRunner.query(`ALTER TABLE "mentor" DROP COLUMN "ifProvideReferral"`);
    }

}
