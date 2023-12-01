import { MigrationInterface, QueryRunner } from "typeorm";

export class ModifiedMentorFieldCompanyService1701251564927 implements MigrationInterface {
    name = 'ModifiedMentorFieldCompanyService1701251564927'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE \`service\` CHANGE \`userId\` \`mentorId\` int NULL`);
        await queryRunner.query(`ALTER TABLE \`mentor\` ADD \`jobTitle\` varchar(255) NOT NULL`);
        await queryRunner.query(`ALTER TABLE \`mentor\` ADD \`fieldId\` int NULL`);
        await queryRunner.query(`ALTER TABLE \`mentor\` ADD \`companyId\` int NULL`);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE \`mentor\` DROP COLUMN \`companyId\``);
        await queryRunner.query(`ALTER TABLE \`mentor\` DROP COLUMN \`fieldId\``);
        await queryRunner.query(`ALTER TABLE \`mentor\` DROP COLUMN \`jobTitle\``);
        await queryRunner.query(`ALTER TABLE \`service\` CHANGE \`mentorId\` \`userId\` int NULL`);
    }

}
