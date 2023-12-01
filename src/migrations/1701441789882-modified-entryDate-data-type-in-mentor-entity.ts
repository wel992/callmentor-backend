import { MigrationInterface, QueryRunner } from "typeorm";

export class ModifiedEntryDateDataTypeInMentorEntity1701441789882 implements MigrationInterface {
    name = 'ModifiedEntryDateDataTypeInMentorEntity1701441789882'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE \`mentor\` DROP COLUMN \`entryDate\``);
        await queryRunner.query(`ALTER TABLE \`mentor\` ADD \`entryDate\` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP`);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE \`mentor\` DROP COLUMN \`entryDate\``);
        await queryRunner.query(`ALTER TABLE \`mentor\` ADD \`entryDate\` datetime NOT NULL`);
    }

}
