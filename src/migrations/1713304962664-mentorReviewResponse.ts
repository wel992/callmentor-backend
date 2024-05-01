import { MigrationInterface, QueryRunner } from "typeorm";

export class MentorReviewResponse1713304962664 implements MigrationInterface {
    name = 'MentorReviewResponse1713304962664'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "order" ADD "mentorReviewResponse" varchar(5000)`);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "order" DROP COLUMN "mentorReviewResponse"`);
    }

}
