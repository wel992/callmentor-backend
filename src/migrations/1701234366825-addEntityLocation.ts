import { MigrationInterface, QueryRunner } from "typeorm";

export class AddEntityLocation1701234366825 implements MigrationInterface {
    name = 'AddEntityLocation1701234366825'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`CREATE TABLE \`location\` (\`id\` int NOT NULL AUTO_INCREMENT, \`name\` varchar(255) NOT NULL, \`createdAt\` timestamp(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6), \`updatedAt\` timestamp(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6) ON UPDATE CURRENT_TIMESTAMP(6), \`deletedAt\` timestamp(6) NULL, PRIMARY KEY (\`id\`)) ENGINE=InnoDB`);
        await queryRunner.query(`CREATE TABLE \`mentor_location\` (\`mentorId\` int NOT NULL, \`locationId\` int NOT NULL, INDEX \`IDX_7f178ff7a100c73065cde4f5ba\` (\`mentorId\`), INDEX \`IDX_e7d2855ffb2c5058f7a5b65559\` (\`locationId\`), PRIMARY KEY (\`mentorId\`, \`locationId\`)) ENGINE=InnoDB`);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`DROP INDEX \`IDX_e7d2855ffb2c5058f7a5b65559\` ON \`mentor_location\``);
        await queryRunner.query(`DROP INDEX \`IDX_7f178ff7a100c73065cde4f5ba\` ON \`mentor_location\``);
        await queryRunner.query(`DROP TABLE \`mentor_location\``);
        await queryRunner.query(`DROP TABLE \`location\``);
    }

}
