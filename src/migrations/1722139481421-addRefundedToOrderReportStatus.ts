import { MigrationInterface, QueryRunner } from "typeorm";

export class addRefundedToOrderReportStatus1722139481421 implements MigrationInterface {
    name = 'addRefundedToOrderReportStatus1722139481421'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`insert into order_status (name) values ('Refunded')`);
        await queryRunner.query(`insert into report_status (name) values ('refunded')`);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`delete from order_status where name = 'Refunded'`);
        await queryRunner.query(`delete from report_status where name = 'refunded'`);
    }

}
