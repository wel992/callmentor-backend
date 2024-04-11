import { MigrationInterface, QueryRunner } from "typeorm";

export class AddExternalLogin1712717420800 implements MigrationInterface {
    name = 'AddExternalLogin1712717420800'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`CREATE TABLE "external_login" ("id" int NOT NULL IDENTITY(1,1), "userId" int NOT NULL, "identityProvider" nvarchar(255) NOT NULL, "externalLoginId" nvarchar(255) NOT NULL, "createdAt" datetime2 NOT NULL CONSTRAINT "DF_4e295ee18d27d41b4ef30a074ef" DEFAULT getdate(), "updatedAt" datetime2 NOT NULL CONSTRAINT "DF_bec2fe0c2ac2e1e49ff0e2374c1" DEFAULT getdate(), "deletedAt" datetime2, CONSTRAINT "PK_8c97a6b3c1f045399d98e3624a5" PRIMARY KEY ("id"))`);
        await queryRunner.query(`ALTER TABLE "user" ALTER COLUMN "passwordHashed" nvarchar(255)`);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "user" ALTER COLUMN "passwordHashed" nvarchar(255) NOT NULL`);
        await queryRunner.query(`DROP TABLE "external_login"`);
    }

}
