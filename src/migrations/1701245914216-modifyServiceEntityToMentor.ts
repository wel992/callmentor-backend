import { MigrationInterface, QueryRunner } from "typeorm";

export class ModifyServiceEntityToMentor1701245914216 implements MigrationInterface {
    name = 'ModifyServiceEntityToMentor1701245914216'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`CREATE TABLE \`mentor_service\` (\`mentorId\` int NOT NULL, \`serviceId\` int NOT NULL, INDEX \`IDX_d7bf3b767badcbe513b936a96d\` (\`mentorId\`), INDEX \`IDX_5136aa7b644c0df85dd9aaf660\` (\`serviceId\`), PRIMARY KEY (\`mentorId\`, \`serviceId\`)) ENGINE=InnoDB`);
        await queryRunner.query(`ALTER TABLE \`service\` DROP COLUMN \`userId\``);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE \`service\` ADD \`userId\` int NULL`);
        await queryRunner.query(`DROP INDEX \`IDX_5136aa7b644c0df85dd9aaf660\` ON \`mentor_service\``);
        await queryRunner.query(`DROP INDEX \`IDX_d7bf3b767badcbe513b936a96d\` ON \`mentor_service\``);
        await queryRunner.query(`DROP TABLE \`mentor_service\``);
    }

}
