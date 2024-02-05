import { MigrationInterface, QueryRunner } from "typeorm";

export class AddAgreePolicyToMentorReview1707104068705 implements MigrationInterface {
    name = 'AddAgreePolicyToMentorReview1707104068705'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "mentor_review" ADD "agreePolicy" bit NOT NULL CONSTRAINT "DF_a1a15cc787702f4097755a290ad" DEFAULT 0`);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "mentor_review" DROP CONSTRAINT "DF_a1a15cc787702f4097755a290ad"`);
        await queryRunner.query(`ALTER TABLE "mentor_review" DROP COLUMN "agreePolicy"`);
    }

}
