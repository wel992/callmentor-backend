import { MigrationInterface, QueryRunner } from "typeorm";

export class AddIdsToService1702625770258 implements MigrationInterface {
    name = 'AddIdsToService1702625770258'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE \`service\` CHANGE \`mentorId\` \`mentorId\` int NOT NULL`);
        await queryRunner.query(`ALTER TABLE \`service\` CHANGE \`serviceTypeId\` \`serviceTypeId\` int NOT NULL`);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE \`service\` CHANGE \`serviceTypeId\` \`serviceTypeId\` int NULL`);
        await queryRunner.query(`ALTER TABLE \`service\` CHANGE \`mentorId\` \`mentorId\` int NULL`);
    }

}
