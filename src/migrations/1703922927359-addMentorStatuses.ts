import { MigrationInterface, QueryRunner } from "typeorm"

export class AddMentorStatuses1703922927359 implements MigrationInterface {

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query('insert into mentor_status (name) values ("Uploading")');
        await queryRunner.query('insert into mentor_status (name) values ("Reviewing")');
        await queryRunner.query('insert into mentor_status (name) values ("Training")');
        await queryRunner.query('insert into mentor_status (name) values ("Done")');
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(
            'delete from mentor_status where name = "Uploading" or name = "Reviewing" or name = "Training" or name = "Done"'
        );
    }

}
