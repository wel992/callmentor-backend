import { MigrationInterface, QueryRunner } from "typeorm";

export class OneTimePasswordInit1700974915095 implements MigrationInterface {
    name = 'OneTimePasswordInit1700974915095'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`CREATE TABLE \`one_time_password\` (\`id\` int NOT NULL AUTO_INCREMENT, \`passwordHash\` varchar(255) NOT NULL, \`expire\` datetime NOT NULL, \`email\` varchar(255) NOT NULL, \`createdAt\` timestamp(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6), \`updatedAt\` timestamp(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6) ON UPDATE CURRENT_TIMESTAMP(6), PRIMARY KEY (\`id\`)) ENGINE=InnoDB`);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`DROP TABLE \`one_time_password\``);
    }

}
