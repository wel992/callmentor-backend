import { MigrationInterface, QueryRunner } from "typeorm";

export class AddEduEmail1716347828878 implements MigrationInterface {
    name = 'AddEduEmail1716347828878'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "user" ADD "eduEmail" nvarchar(255)`);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "user" DROP COLUMN "eduEmail"`);
    }

}
