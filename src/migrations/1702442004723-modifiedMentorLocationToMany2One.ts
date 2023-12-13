import { MigrationInterface, QueryRunner } from 'typeorm';

export class ModifiedMentorLocationToMany2One1702442004723 implements MigrationInterface {
    name = 'ModifiedMentorLocationToMany2One1702442004723';

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE \`mentor\` ADD \`locationId\` int NULL`);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE \`mentor\` DROP COLUMN \`locationId\``);
    }
}
