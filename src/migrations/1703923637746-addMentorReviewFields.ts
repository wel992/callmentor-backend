import { MigrationInterface, QueryRunner } from "typeorm";

export class AddMentorReviewFields1703923637746 implements MigrationInterface {
    name = 'AddMentorReviewFields1703923637746'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`CREATE TABLE \`work_permit_type\` (\`id\` int NOT NULL AUTO_INCREMENT, \`name\` varchar(255) NOT NULL, \`createdAt\` timestamp(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6), \`updatedAt\` timestamp(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6) ON UPDATE CURRENT_TIMESTAMP(6), \`deletedAt\` timestamp(6) NULL, PRIMARY KEY (\`id\`)) ENGINE=InnoDB`);
        await queryRunner.query(`ALTER TABLE \`mentor\` ADD \`mentorStatusId\` int NOT NULL DEFAULT 1`);
        await queryRunner.query(`ALTER TABLE \`mentor\` ADD \`jobOfferId\` int NULL`);
        await queryRunner.query(`ALTER TABLE \`mentor\` ADD \`workPermitId\` int NULL`);
        await queryRunner.query(`ALTER TABLE \`mentor\` ADD \`workPermitTypeId\` int NULL`);
        await queryRunner.query('insert into work_permit_type (name) values ("Work Permit")');
        await queryRunner.query('insert into work_permit_type (name) values ("Permanent Resident")');
        await queryRunner.query('insert into work_permit_type (name) values ("Citizen")');
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE \`mentor\` DROP COLUMN \`workPermitTypeId\``);
        await queryRunner.query(`ALTER TABLE \`mentor\` DROP COLUMN \`workPermitId\``);
        await queryRunner.query(`ALTER TABLE \`mentor\` DROP COLUMN \`jobOfferId\``);
        await queryRunner.query(`ALTER TABLE \`mentor\` DROP COLUMN \`mentorStatusId\``);
        await queryRunner.query(`DROP TABLE \`work_permit_type\``);
    }

}
