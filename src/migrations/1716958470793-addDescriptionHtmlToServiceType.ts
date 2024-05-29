import { MigrationInterface, QueryRunner } from "typeorm";

export class AddDescriptionHtmlToServiceType1716958470793 implements MigrationInterface {
    name = 'AddDescriptionHtmlToServiceType1716958470793'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "service_type" ADD "descriptionHtml" varchar(5000)`);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "service_type" DROP COLUMN "descriptionHtml"`);
    }

}
