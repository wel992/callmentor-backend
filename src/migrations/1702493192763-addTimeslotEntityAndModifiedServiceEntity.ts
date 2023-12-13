import { MigrationInterface, QueryRunner } from "typeorm";

export class AddTimeslotEntityAndModifiedServiceEntity1702493192763 implements MigrationInterface {
    name = 'AddTimeslotEntityAndModifiedServiceEntity1702493192763'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`CREATE TABLE \`timeslot\` (\`id\` int NOT NULL AUTO_INCREMENT, \`mentorId\` int NOT NULL, \`start\` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP, \`end\` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP, \`createdAt\` timestamp(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6), \`updatedAt\` timestamp(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6) ON UPDATE CURRENT_TIMESTAMP(6), \`deletedAt\` timestamp(6) NULL, PRIMARY KEY (\`id\`)) ENGINE=InnoDB`);
        await queryRunner.query(`CREATE TABLE \`timeslot_services_accepted\` (\`timeslotId\` int NOT NULL, \`servicesAccepted\` int NOT NULL, INDEX \`IDX_1470f030ab01da7b6d3c2da9a6\` (\`timeslotId\`), INDEX \`IDX_6d5fccede73322f47f01007daa\` (\`servicesAccepted\`), PRIMARY KEY (\`timeslotId\`, \`servicesAccepted\`)) ENGINE=InnoDB`);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`DROP INDEX \`IDX_6d5fccede73322f47f01007daa\` ON \`timeslot_services_accepted\``);
        await queryRunner.query(`DROP INDEX \`IDX_1470f030ab01da7b6d3c2da9a6\` ON \`timeslot_services_accepted\``);
        await queryRunner.query(`DROP TABLE \`timeslot_services_accepted\``);
        await queryRunner.query(`DROP TABLE \`timeslot\``);
    }

}
