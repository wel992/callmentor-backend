import { MigrationInterface, QueryRunner } from "typeorm";

export class AddJobTitleFieldToMentor1701246594366 implements MigrationInterface {
    name = 'AddJobTitleFieldToMentor1701246594366'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE \`mentor\` ADD \`jobTitle\` varchar(255) NOT NULL`);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE \`mentor\` DROP COLUMN \`jobTitle\``);
    }

}
