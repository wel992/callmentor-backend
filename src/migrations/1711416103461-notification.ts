import { MigrationInterface, QueryRunner } from "typeorm";

export class Notification1711416103461 implements MigrationInterface {
    name = 'Notification1711416103461'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`CREATE TABLE "notification" ("id" int NOT NULL IDENTITY(1,1), "sendToUserId" int NOT NULL, "sendFromUserId" int NOT NULL, "notificationContent" varchar(5000), "createdAt" datetime2 NOT NULL CONSTRAINT "DF_b11a5e627c41d4dc3170f1d3703" DEFAULT getdate(), "deletedAt" datetime2, CONSTRAINT "PK_705b6c7cdf9b2c2ff7ac7872cb7" PRIMARY KEY ("id"))`);
        await queryRunner.query(`ALTER TABLE "service" DROP CONSTRAINT "DF_2763f86c4e9fe260434928cc07b"`);
        await queryRunner.query(`ALTER TABLE "service" DROP COLUMN "price"`);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "service" ADD "price" decimal(10,2) NOT NULL`);
        await queryRunner.query(`ALTER TABLE "service" ADD CONSTRAINT "DF_2763f86c4e9fe260434928cc07b" DEFAULT 0 FOR "price"`);
        await queryRunner.query(`DROP TABLE "notification"`);
    }

}
