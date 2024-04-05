import { MigrationInterface, QueryRunner } from "typeorm";

export class EntitiesUpdate1712358271407 implements MigrationInterface {
    name = 'EntitiesUpdate1712358271407'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`EXEC sp_rename "call-mentor.dbo.education.majorId", "majorsId"`);
        await queryRunner.query(`CREATE TABLE "majors" ("id" int NOT NULL IDENTITY(1,1), "name" nvarchar(255) NOT NULL, "createdAt" datetime2 NOT NULL CONSTRAINT "DF_e267394bf0ad938faf470fa25bf" DEFAULT getdate(), "updatedAt" datetime2 NOT NULL CONSTRAINT "DF_0be47623c0513b8de2a9659c633" DEFAULT getdate(), "deletedAt" datetime2, CONSTRAINT "PK_9d82cf80fe0593040e50ccb297e" PRIMARY KEY ("id"))`);
        await queryRunner.query(`CREATE TABLE "expertises" ("id" int NOT NULL IDENTITY(1,1), "name" nvarchar(255) NOT NULL, "createdAt" datetime2 NOT NULL CONSTRAINT "DF_99f48f258859e7e1910ae464ebf" DEFAULT getdate(), "updatedAt" datetime2 NOT NULL CONSTRAINT "DF_167473d6705a8a5a277e40cd1f2" DEFAULT getdate(), "deletedAt" datetime2, CONSTRAINT "PK_18581dcc6fc6f0d816a19cb7dc3" PRIMARY KEY ("id"))`);
        await queryRunner.query(`CREATE TABLE "languages" ("id" int NOT NULL IDENTITY(1,1), "name" nvarchar(255) NOT NULL, "createdAt" datetime2 NOT NULL CONSTRAINT "DF_dd2c55056f3c104e03c9b234a46" DEFAULT getdate(), "updatedAt" datetime2 NOT NULL CONSTRAINT "DF_aef975ffe2f43b67fdb6823a508" DEFAULT getdate(), "deletedAt" datetime2, CONSTRAINT "PK_b517f827ca496b29f4d549c631d" PRIMARY KEY ("id"))`);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`DROP TABLE "languages"`);
        await queryRunner.query(`DROP TABLE "expertises"`);
        await queryRunner.query(`DROP TABLE "majors"`);
        await queryRunner.query(`EXEC sp_rename "call-mentor.dbo.education.majorsId", "majorId"`);
    }

}
