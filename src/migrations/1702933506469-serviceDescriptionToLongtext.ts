import { MigrationInterface, QueryRunner } from "typeorm";

export class ServiceDescriptionToLongtext1702933506469 implements MigrationInterface {
    name = 'ServiceDescriptionToLongtext1702933506469'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE \`service\` DROP COLUMN \`description\``);
        await queryRunner.query(`ALTER TABLE \`service\` ADD \`description\` longtext NOT NULL`);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE \`service\` DROP COLUMN \`description\``);
        await queryRunner.query(`ALTER TABLE \`service\` ADD \`description\` varchar(255) NOT NULL`);
    }

}
