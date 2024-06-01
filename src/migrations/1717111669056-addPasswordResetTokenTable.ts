import { MigrationInterface, QueryRunner } from "typeorm";

export class AddPasswordResetTokenTable1717111669056 implements MigrationInterface {
    name = 'AddPasswordResetTokenTable1717111669056'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`CREATE TABLE "password_reset_token" ("id" int NOT NULL IDENTITY(1,1), "token" nvarchar(255) NOT NULL, "expire" datetime NOT NULL, "userId" int NOT NULL, "createdAt" datetime2 NOT NULL CONSTRAINT "DF_ac516108dad4d4797f14a841442" DEFAULT getdate(), "updatedAt" datetime2 NOT NULL CONSTRAINT "DF_1724fa780c629310dbcbecfdc4f" DEFAULT getdate(), CONSTRAINT "PK_838af121380dfe3a6330e04f5bb" PRIMARY KEY ("id"))`);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`DROP TABLE "password_reset_token"`);
    }

}
