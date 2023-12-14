import { MigrationInterface, QueryRunner } from "typeorm";

export class AddJobtitleEntityAndModifiedMentorEntity1702543516262 implements MigrationInterface {
    name = 'AddJobtitleEntityAndModifiedMentorEntity1702543516262'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE \`mentor\` CHANGE \`jobTitle\` \`jobTitleId\` varchar(255) NOT NULL`);
        await queryRunner.query(`CREATE TABLE \`job_title\` (\`id\` int NOT NULL AUTO_INCREMENT, \`name\` varchar(255) NOT NULL, \`createdAt\` timestamp(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6), \`updatedAt\` timestamp(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6) ON UPDATE CURRENT_TIMESTAMP(6), \`deletedAt\` timestamp(6) NULL, PRIMARY KEY (\`id\`)) ENGINE=InnoDB`);
        await queryRunner.query(`ALTER TABLE \`mentor\` DROP COLUMN \`jobTitleId\``);
        await queryRunner.query(`ALTER TABLE \`mentor\` ADD \`jobTitleId\` int NULL`);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE \`mentor\` DROP COLUMN \`jobTitleId\``);
        await queryRunner.query(`ALTER TABLE \`mentor\` ADD \`jobTitleId\` varchar(255) NOT NULL`);
        await queryRunner.query(`DROP TABLE \`job_title\``);
        await queryRunner.query(`ALTER TABLE \`mentor\` CHANGE \`jobTitleId\` \`jobTitle\` varchar(255) NOT NULL`);
    }

}
