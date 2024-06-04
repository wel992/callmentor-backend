import { MigrationInterface, QueryRunner } from "typeorm";

export class UpdateJobTitleInExperience1717471556920 implements MigrationInterface {
    name = 'UpdateJobTitleInExperience1717471556920'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "experience" ADD "jobTitle" nvarchar(255)`);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "experience" DROP COLUMN "jobTitle"`);
    }

}
