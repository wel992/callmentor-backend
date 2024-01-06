import { MigrationInterface, QueryRunner } from 'typeorm';

export class AddUserRoles1702928678649 implements MigrationInterface {
    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query('insert into user_role (name) values ("Admin")');
        await queryRunner.query('insert into user_role (name) values ("Mentor")');
        await queryRunner.query('insert into user_role (name) values ("Mentee")');
        await queryRunner.query('insert into user_role (name) values ("Base")');
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(
            'delete from user_role where name = "Admin" or name = "Mentor" or name = "Mentee" or name = "Base"'
        );
    }
}
