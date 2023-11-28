import { MigrationInterface, QueryRunner } from "typeorm";

export class ModifyFieldCompanyMentorEntities1701184424808 implements MigrationInterface {
    name = 'ModifyFieldCompanyMentorEntities1701184424808'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`CREATE TABLE \`mentor_field\` (\`mentorId\` int NOT NULL, \`fieldId\` int NOT NULL, INDEX \`IDX_65fa2a96d37825e163acd580c6\` (\`mentorId\`), INDEX \`IDX_925f43ce3ce2fd65b6a5ea281f\` (\`fieldId\`), PRIMARY KEY (\`mentorId\`, \`fieldId\`)) ENGINE=InnoDB`);
        await queryRunner.query(`CREATE TABLE \`mentor_company\` (\`mentorId\` int NOT NULL, \`companyId\` int NOT NULL, INDEX \`IDX_22d1872eeba01520656cf7dd39\` (\`mentorId\`), INDEX \`IDX_97419a0bd0c0a4195af852d2bf\` (\`companyId\`), PRIMARY KEY (\`mentorId\`, \`companyId\`)) ENGINE=InnoDB`);
        await queryRunner.query(`ALTER TABLE \`mentor\` DROP COLUMN \`companyId\``);
        await queryRunner.query(`ALTER TABLE \`mentor\` DROP COLUMN \`fieldId\``);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE \`mentor\` ADD \`fieldId\` int NULL`);
        await queryRunner.query(`ALTER TABLE \`mentor\` ADD \`companyId\` int NULL`);
        await queryRunner.query(`DROP INDEX \`IDX_97419a0bd0c0a4195af852d2bf\` ON \`mentor_company\``);
        await queryRunner.query(`DROP INDEX \`IDX_22d1872eeba01520656cf7dd39\` ON \`mentor_company\``);
        await queryRunner.query(`DROP TABLE \`mentor_company\``);
        await queryRunner.query(`DROP INDEX \`IDX_925f43ce3ce2fd65b6a5ea281f\` ON \`mentor_field\``);
        await queryRunner.query(`DROP INDEX \`IDX_65fa2a96d37825e163acd580c6\` ON \`mentor_field\``);
        await queryRunner.query(`DROP TABLE \`mentor_field\``);
    }

}
