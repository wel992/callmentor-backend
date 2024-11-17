import { MigrationInterface, QueryRunner } from "typeorm";

export class AddCalendarOauthTable1731866182098 implements MigrationInterface {
    name = 'AddCalendarOauthTable1731866182098'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`CREATE TABLE "calendar_oauth" ("id" int NOT NULL IDENTITY(1,1), "userId" nvarchar(255) NOT NULL, "access_token" nvarchar(255) NOT NULL, "refresh_token" nvarchar(255) NOT NULL, "expires_at" datetime NOT NULL, "calendarType" int NOT NULL, "createdAt" datetime2 NOT NULL CONSTRAINT "DF_0a661348267cd9a9000442d6e61" DEFAULT getdate(), "updatedAt" datetime2 NOT NULL CONSTRAINT "DF_89247c8950fc629256f089a6411" DEFAULT getdate(), "deletedAt" datetime2, CONSTRAINT "PK_5d7c9b1f1b5c095f0b75010ca6b" PRIMARY KEY ("id"))`);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`DROP TABLE "calendar_oauth"`);
    }

}
