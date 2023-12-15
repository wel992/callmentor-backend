import { MigrationInterface, QueryRunner } from "typeorm";

export class AddIdsToMentor1702625637977 implements MigrationInterface {
    name = 'AddIdsToMentor1702625637977'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE \`mentor\` CHANGE \`userId\` \`userId\` int NOT NULL`);
        await queryRunner.query(`ALTER TABLE \`mentor\` CHANGE \`jobTitleId\` \`jobTitleId\` int NOT NULL`);
        await queryRunner.query(`ALTER TABLE \`mentor\` CHANGE \`fieldId\` \`fieldId\` int NOT NULL`);
        await queryRunner.query(`ALTER TABLE \`mentor\` CHANGE \`companyId\` \`companyId\` int NOT NULL`);
        await queryRunner.query(`ALTER TABLE \`mentor\` CHANGE \`locationId\` \`locationId\` int NOT NULL`);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE \`mentor\` CHANGE \`locationId\` \`locationId\` int NULL`);
        await queryRunner.query(`ALTER TABLE \`mentor\` CHANGE \`companyId\` \`companyId\` int NULL`);
        await queryRunner.query(`ALTER TABLE \`mentor\` CHANGE \`fieldId\` \`fieldId\` int NULL`);
        await queryRunner.query(`ALTER TABLE \`mentor\` CHANGE \`jobTitleId\` \`jobTitleId\` int NULL`);
        await queryRunner.query(`ALTER TABLE \`mentor\` CHANGE \`userId\` \`userId\` int NULL`);
    }

}
