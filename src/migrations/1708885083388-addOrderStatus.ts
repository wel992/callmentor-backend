import { MigrationInterface, QueryRunner } from "typeorm";

export class AddOrderStatus1708885083388 implements MigrationInterface {
    name = 'AddOrderStatus1708885083388'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`CREATE TABLE "order_status" ("id" int NOT NULL IDENTITY(1,1), "name" nvarchar(255) NOT NULL, "createdAt" datetime2 NOT NULL CONSTRAINT "DF_0fa6c32e0c12a7536d8f5fb4c81" DEFAULT getdate(), "updatedAt" datetime2 NOT NULL CONSTRAINT "DF_f2782d4a80f4c90938e07a5e488" DEFAULT getdate(), "deletedAt" datetime2, CONSTRAINT "PK_8ea75b2a26f83f3bc98b9c6aaf6" PRIMARY KEY ("id"))`);
        await queryRunner.query(`ALTER TABLE "order" ADD "orderStatusId" int NOT NULL CONSTRAINT "DF_9529e529c43a0e47aee39fd0a7a" DEFAULT 1`);
        await queryRunner.query(`ALTER TABLE "order" ADD "paymentSession" nvarchar(255)`);
        await queryRunner.query(`insert into order_status (name) values ('Unpaid')`);
        await queryRunner.query(`insert into order_status (name) values ('Upcoming')`);
        await queryRunner.query(`insert into order_status (name) values ('Ended')`);
        await queryRunner.query(`insert into order_status (name) values ('Cancelled')`);
        await queryRunner.query(`insert into order_status (name) values ('Pending Approval')`);
        await queryRunner.query(`insert into order_status (name) values ('Rejected')`);
        await queryRunner.query(`insert into order_status (name) values ('Completed')`);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "order" DROP COLUMN "paymentSession"`);
        await queryRunner.query(`ALTER TABLE "order" DROP CONSTRAINT "DF_9529e529c43a0e47aee39fd0a7a"`);
        await queryRunner.query(`ALTER TABLE "order" DROP COLUMN "orderStatusId"`);
        await queryRunner.query(`DROP TABLE "order_status"`);
    }

}
