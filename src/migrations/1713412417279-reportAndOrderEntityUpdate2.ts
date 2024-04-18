import { MigrationInterface, QueryRunner } from "typeorm";

export class ReportAndOrderEntityUpdate21713412417279 implements MigrationInterface {
    name = 'ReportAndOrderEntityUpdate21713412417279'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`CREATE TABLE "report_status" ("id" int NOT NULL IDENTITY(1,1), "name" nvarchar(255) NOT NULL, "createdAt" datetime2 NOT NULL CONSTRAINT "DF_85b04212095fa86726c9aa36e47" DEFAULT getdate(), "updatedAt" datetime2 NOT NULL CONSTRAINT "DF_4132a48003c956a18923664d318" DEFAULT getdate(), "deletedAt" datetime2, CONSTRAINT "PK_4ef70774d60f7fe75afb6c11690" PRIMARY KEY ("id"))`);
        await queryRunner.query(`CREATE TABLE "report" ("id" int NOT NULL IDENTITY(1,1), "orderId" int NOT NULL, "comment" varchar(5000), "platformResponse" varchar(5000), "reportStatusId" int NOT NULL CONSTRAINT "DF_1d9c253f00e5009de7e6032bf36" DEFAULT 1, "createdAt" datetime2 NOT NULL CONSTRAINT "DF_6c913923615c24f165d5999a6d6" DEFAULT getdate(), "updatedAt" datetime2 NOT NULL CONSTRAINT "DF_544077f48b16353f9500111bf1b" DEFAULT getdate(), "deletedAt" datetime2, CONSTRAINT "PK_99e4d0bea58cba73c57f935a546" PRIMARY KEY ("id"))`);
        await queryRunner.query(`ALTER TABLE "order" ADD "reviewAt" datetime`);
        await queryRunner.query(`ALTER TABLE "order" ADD "responseAt" datetime`);
        await queryRunner.query(`INSERT INTO report_status (name) values ('pending')`);
        await queryRunner.query(`INSERT INTO report_status (name) values ('resolved')`);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "order" DROP COLUMN "responseAt"`);
        await queryRunner.query(`ALTER TABLE "order" DROP COLUMN "reviewAt"`);
        await queryRunner.query(`DROP TABLE "report"`);
        await queryRunner.query(`DROP TABLE "report_status"`);
    }

}
