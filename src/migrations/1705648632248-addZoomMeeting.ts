import { MigrationInterface, QueryRunner } from "typeorm";

export class AddZoomMeeting1705648632248 implements MigrationInterface {
    name = 'AddZoomMeeting1705648632248'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`EXEC sp_rename "call-mentor.dbo.meeting.meetingUrl", "zoomMeetingId"`);
        await queryRunner.query(`CREATE TABLE "zoom_meeting" ("id" int NOT NULL IDENTITY(1,1), "meetingNumber" nvarchar(255) NOT NULL, "password" nvarchar(255) NOT NULL, "createdAt" datetime2 NOT NULL CONSTRAINT "DF_b6c5771cee0866c9d413f89306a" DEFAULT getdate(), "updatedAt" datetime2 NOT NULL CONSTRAINT "DF_c88aaed82ea117125dfff0f56ef" DEFAULT getdate(), "deletedAt" datetime2, CONSTRAINT "PK_4621c6540410b0eb1f2d20f9599" PRIMARY KEY ("id"))`);
        await queryRunner.query(`ALTER TABLE "meeting" DROP COLUMN "zoomMeetingId"`);
        await queryRunner.query(`ALTER TABLE "meeting" ADD "zoomMeetingId" int NOT NULL`);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "meeting" DROP COLUMN "zoomMeetingId"`);
        await queryRunner.query(`ALTER TABLE "meeting" ADD "zoomMeetingId" nvarchar(255) NOT NULL`);
        await queryRunner.query(`DROP TABLE "zoom_meeting"`);
        await queryRunner.query(`EXEC sp_rename "call-mentor.dbo.meeting.zoomMeetingId", "meetingUrl"`);
    }

}
