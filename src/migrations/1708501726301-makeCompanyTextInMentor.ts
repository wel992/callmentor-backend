import { MigrationInterface, QueryRunner } from "typeorm";

export class MakeCompanyTextInMentor1708501726301 implements MigrationInterface {
    name = 'MakeCompanyTextInMentor1708501726301'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "mentor" DROP COLUMN "companyId"`);
        await queryRunner.query(`ALTER TABLE "mentor" ADD "company" nvarchar(255)`);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "mentor" DROP COLUMN "company"`);
        await queryRunner.query(`ALTER TABLE "mentor" ADD "companyId" int`);
    }

}
