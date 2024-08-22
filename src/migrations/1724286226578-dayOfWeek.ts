import { MigrationInterface, QueryRunner } from "typeorm";

export class DayOfWeek1724286226578 implements MigrationInterface {
    name = 'DayOfWeek1724286226578'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`CREATE TABLE "dayof_week" ("id" int NOT NULL IDENTITY(1,1), "name" nvarchar(255) NOT NULL, "value" int NOT NULL, CONSTRAINT "PK_bce580290453c9a7919d0625cf6" PRIMARY KEY ("id"))`);
        await queryRunner.query(`INSERT INTO dayof_week (name, value) VALUES ('Sun', 0)`);
        await queryRunner.query(`INSERT INTO dayof_week (name, value) VALUES ('Mon', 1)`);
        await queryRunner.query(`INSERT INTO dayof_week (name, value) VALUES ('Tue', 2)`);
        await queryRunner.query(`INSERT INTO dayof_week (name, value) VALUES ('Wed', 3)`);
        await queryRunner.query(`INSERT INTO dayof_week (name, value) VALUES ('Thu', 4)`);
        await queryRunner.query(`INSERT INTO dayof_week (name, value) VALUES ('Fri', 5)`);
        await queryRunner.query(`INSERT INTO dayof_week (name, value) VALUES ('Sat', 6)`);
    
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`DROP TABLE "dayof_week"`);
    }

}
