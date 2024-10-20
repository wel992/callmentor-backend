import { MigrationInterface, QueryRunner } from "typeorm";

export class MentorStatusRename1728577415115 implements MigrationInterface {
    name = 'MentorStatusRename1728577415115'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`update mentor_status set name = 'Linking Payout' where name = 'Connecting Payout'`);

    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`update mentor_status set name = 'Connecting Payout' where name = 'Linking Payout'`);
    }

}
