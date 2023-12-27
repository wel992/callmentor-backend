import { MigrationInterface, QueryRunner } from "typeorm";

export class MakePreMeetingCommentnullable1703665738502 implements MigrationInterface {
    name = 'MakePreMeetingCommentnullable1703665738502'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE \`meeting\` CHANGE \`preMeetingComment\` \`preMeetingComment\` longtext NULL`);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE \`meeting\` CHANGE \`preMeetingComment\` \`preMeetingComment\` longtext NOT NULL`);
    }

}
