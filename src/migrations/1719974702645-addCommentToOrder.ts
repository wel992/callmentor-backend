import { MigrationInterface, QueryRunner } from "typeorm";

export class AddCommentToOrder1719974702645 implements MigrationInterface {
    name = 'AddCommentToOrder1719974702645'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "order" ADD "comment" varchar(5000)`);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "order" DROP COLUMN "comment"`);
    }

}
