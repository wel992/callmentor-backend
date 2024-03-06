import { MigrationInterface, QueryRunner } from "typeorm";

export class UpdateOrder1709594388813 implements MigrationInterface {
    name = 'UpdateOrder1709594388813'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "service" DROP COLUMN "duration"`);
        await queryRunner.query(`ALTER TABLE "service" DROP COLUMN "price"`);
        await queryRunner.query(`ALTER TABLE "meeting" DROP COLUMN "serviceId"`);
        await queryRunner.query(`ALTER TABLE "meeting" DROP COLUMN "preMeetingComment"`);
        await queryRunner.query(`ALTER TABLE "meeting" DROP COLUMN "googleDriveFolderId"`);
        await queryRunner.query(`ALTER TABLE "service_type" ADD "workflowConfig" varchar(5000)`);
        await queryRunner.query(`ALTER TABLE "mentor" ADD "hourlySalary" decimal(10,2) NOT NULL CONSTRAINT "DF_8028ce7e8a036cc8ac46748f517" DEFAULT 0`);
        await queryRunner.query(`ALTER TABLE "order" ADD "serviceId" int NOT NULL`);
        await queryRunner.query(`ALTER TABLE "order" ADD "preMeetingComment" varchar(5000)`);
        await queryRunner.query(`ALTER TABLE "order" ADD "googleDriveFolderId" nvarchar(255)`);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "order" DROP COLUMN "googleDriveFolderId"`);
        await queryRunner.query(`ALTER TABLE "order" DROP COLUMN "preMeetingComment"`);
        await queryRunner.query(`ALTER TABLE "order" DROP COLUMN "serviceId"`);
        await queryRunner.query(`ALTER TABLE "mentor" DROP CONSTRAINT "DF_8028ce7e8a036cc8ac46748f517"`);
        await queryRunner.query(`ALTER TABLE "mentor" DROP COLUMN "hourlySalary"`);
        await queryRunner.query(`ALTER TABLE "service_type" DROP COLUMN "workflowConfig"`);
        await queryRunner.query(`ALTER TABLE "meeting" ADD "googleDriveFolderId" nvarchar(255)`);
        await queryRunner.query(`ALTER TABLE "meeting" ADD "preMeetingComment" varchar(5000)`);
        await queryRunner.query(`ALTER TABLE "meeting" ADD "serviceId" int NOT NULL`);
        await queryRunner.query(`ALTER TABLE "service" ADD "price" decimal(10,2) NOT NULL`);
        await queryRunner.query(`ALTER TABLE "service" ADD "duration" int NOT NULL`);
    }

}
