import { MigrationInterface, QueryRunner } from "typeorm";

export class AddWordCountToFile1709776032526 implements MigrationInterface {
    name = 'AddWordCountToFile1709776032526'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "file" ADD "wordCount" int NOT NULL CONSTRAINT "DF_24ac2800c3ef7aaf8ac10f1b943" DEFAULT 0`);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "file" DROP CONSTRAINT "DF_24ac2800c3ef7aaf8ac10f1b943"`);
        await queryRunner.query(`ALTER TABLE "file" DROP COLUMN "wordCount"`);
    }

}
