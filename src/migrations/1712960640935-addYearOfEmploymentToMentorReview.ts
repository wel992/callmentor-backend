import { MigrationInterface, QueryRunner } from "typeorm";

export class AddYearOfEmploymentToMentorReview1712960640935 implements MigrationInterface {
    name = 'AddYearOfEmploymentToMentorReview1712960640935'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "mentor_review" ADD "yearOfEmployment" int`);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "mentor_review" DROP COLUMN "yearOfEmployment"`);
    }

}
