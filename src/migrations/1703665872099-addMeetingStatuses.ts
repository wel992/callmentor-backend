import { MigrationInterface, QueryRunner } from "typeorm"

export class AddMeetingStatuses1703665872099 implements MigrationInterface {

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query('insert into meeting_status (name) values ("Upcoming")');
        await queryRunner.query('insert into meeting_status (name) values ("Completed")');
        await queryRunner.query('insert into meeting_status (name) values ("Cancelled")');
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(
            'delete from meeting_status where name = "Upcoming" or name = "Completed" or name = "Cancelled"'
        );
    }

}
