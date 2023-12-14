import { MigrationInterface, QueryRunner } from "typeorm";

export class ModifiedTimeslotIntermediateTableName1702543875762 implements MigrationInterface {
    name = 'ModifiedTimeslotIntermediateTableName1702543875762'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`CREATE TABLE \`timeslot_services_accepted_service\` (\`timeslotId\` int NOT NULL, \`servicesAccepted\` int NOT NULL, INDEX \`IDX_ff20045a55d67b5a1b5e7928d3\` (\`timeslotId\`), INDEX \`IDX_794e6206bf2326f36f06b56a81\` (\`servicesAccepted\`), PRIMARY KEY (\`timeslotId\`, \`servicesAccepted\`)) ENGINE=InnoDB`);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`DROP INDEX \`IDX_794e6206bf2326f36f06b56a81\` ON \`timeslot_services_accepted_service\``);
        await queryRunner.query(`DROP INDEX \`IDX_ff20045a55d67b5a1b5e7928d3\` ON \`timeslot_services_accepted_service\``);
        await queryRunner.query(`DROP TABLE \`timeslot_services_accepted_service\``);
    }

}
