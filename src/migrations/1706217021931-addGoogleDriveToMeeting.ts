import { MigrationInterface, QueryRunner } from "typeorm";

export class AddGoogleDriveToMeeting1706217021931 implements MigrationInterface {
    name = 'AddGoogleDriveToMeeting1706217021931'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`CREATE TABLE "service_files_file" ("serviceId" int NOT NULL, "fileId" int NOT NULL, CONSTRAINT "PK_aa96b4be5d1cd1a933888ebbbdc" PRIMARY KEY ("serviceId", "fileId"))`);
        await queryRunner.query(`CREATE INDEX "IDX_dc3c4e09a64576089968dd7e15" ON "service_files_file" ("serviceId") `);
        await queryRunner.query(`CREATE INDEX "IDX_827f2df5452232d24db6f0c5c6" ON "service_files_file" ("fileId") `);
        await queryRunner.query(`ALTER TABLE "meeting" ADD "googleDriveFolderId" nvarchar(255)`);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "meeting" DROP COLUMN "googleDriveFolderId"`);
        await queryRunner.query(`DROP INDEX "IDX_827f2df5452232d24db6f0c5c6" ON "service_files_file"`);
        await queryRunner.query(`DROP INDEX "IDX_dc3c4e09a64576089968dd7e15" ON "service_files_file"`);
        await queryRunner.query(`DROP TABLE "service_files_file"`);
    }

}
