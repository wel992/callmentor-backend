import { MigrationInterface, QueryRunner } from "typeorm";

export class ServiceTypeRename1728428757349 implements MigrationInterface {
    name = 'ServiceTypeRename1728428757349'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`update service_type set name = 'Coffee Chat' where name = 'Free Session'`);
        await queryRunner.query(`update service_type set name = 'Resume Polishing' where name = 'Resume Review'`);
        await queryRunner.query(`update service_type set name = 'Resume Writing' where name = 'Resume Rewrite'`);
        await queryRunner.query(`update service_type set name = 'Behavioural Mock Interview' where name = 'BQ Interview'`);
        await queryRunner.query(`update service_type set name = 'Technical Mock Interview' where name = 'Tech Interview'`);
        await queryRunner.query(`update service_type set name = 'Case Mock Interview' where name = 'Case Interview'`);
        await queryRunner.query(`update service_type set name = 'Behavioural Interview Training' where name = 'BQ Training'`);
        await queryRunner.query(`update service_type set name = 'Technical Interview Training' where name = 'Tech Training'`);
        await queryRunner.query(`update service_type set name = 'Case Interview Training' where name = 'Case Training'`);

    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`update service_type set name = 'Free Session' where name = 'Coffee Chat'`);
        await queryRunner.query(`update service_type set name = 'Resume Review' where name = 'Resume Polishing'`);
        await queryRunner.query(`update service_type set name = 'Resume Rewrite' where name = 'Resume Writing'`);
        await queryRunner.query(`update service_type set name = 'BQ Interview' where name = 'Behavioural Mock Interview'`);
        await queryRunner.query(`update service_type set name = 'Tech Interview' where name = 'Technical Mock Interview'`);
        await queryRunner.query(`update service_type set name = 'Case Interview' where name = 'Case Mock Interview'`);
        await queryRunner.query(`update service_type set name = 'BQ Training' where name = 'Behavioural Interview Training'`);
        await queryRunner.query(`update service_type set name = 'Tech Training' where name = 'Technical Interview Training'`);
        await queryRunner.query(`update service_type set name = 'Case Training' where name = 'Case Interview Training'`);
    }

}
