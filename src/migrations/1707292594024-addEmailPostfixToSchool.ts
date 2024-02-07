import { MigrationInterface, QueryRunner } from "typeorm";

export class AddEmailPostfixToSchool1707292594024 implements MigrationInterface {
    name = 'AddEmailPostfixToSchool1707292594024'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "school" ADD "emailPostfix" nvarchar(255)`);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "school" DROP COLUMN "emailPostfix"`);
    }

}
