import { MigrationInterface, QueryRunner } from "typeorm";

export class AddStripeIdToMentor1712800074290 implements MigrationInterface {
    name = 'AddStripeIdToMentor1712800074290'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "mentor" ADD "stripeId" varchar(255)`);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "mentor" DROP COLUMN "stripeId"`);
    }

}
