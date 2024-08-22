import { MigrationInterface, QueryRunner } from "typeorm";

export class Availability1724288687645 implements MigrationInterface {
    name = 'Availability1724288687645'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`CREATE TABLE "dayof_week" ("id" int NOT NULL IDENTITY(1,1), "name" nvarchar(255) NOT NULL, "value" int NOT NULL, "createdAt" datetime2 NOT NULL CONSTRAINT "DF_500bbf2677b5a1a7071174d362a" DEFAULT getdate(), "updatedAt" datetime2 NOT NULL CONSTRAINT "DF_639a3dd99a9dcdd8f9df4096335" DEFAULT getdate(), "deletedAt" datetime2, CONSTRAINT "PK_bce580290453c9a7919d0625cf6" PRIMARY KEY ("id"))`);
        await queryRunner.query(`CREATE TABLE "availability" ("id" int NOT NULL IDENTITY(1,1), "start" datetime NOT NULL, "end" datetime NOT NULL, "timezone" nvarchar(255) NOT NULL, "createdAt" datetime2 NOT NULL CONSTRAINT "DF_ec694ac5aa40776dc3a48e851af" DEFAULT getdate(), "updatedAt" datetime2 NOT NULL CONSTRAINT "DF_9b89d6177c0e37237802e163036" DEFAULT getdate(), "deletedAt" datetime2, "mentorId" int, CONSTRAINT "PK_05a8158cf1112294b1c86e7f1d3" PRIMARY KEY ("id"))`);
        await queryRunner.query(`CREATE TABLE "availability_days_of_week_dayof_week" ("availabilityId" int NOT NULL, "dayofWeekId" int NOT NULL, CONSTRAINT "PK_368d81f81e7f1db6e2d79c4852e" PRIMARY KEY ("availabilityId", "dayofWeekId"))`);
        await queryRunner.query(`CREATE INDEX "IDX_7ebee65e5885edc96cac5f7ed2" ON "availability_days_of_week_dayof_week" ("availabilityId") `);
        await queryRunner.query(`CREATE INDEX "IDX_8660fa9ef0644a06dd3938b3a3" ON "availability_days_of_week_dayof_week" ("dayofWeekId") `);
        await queryRunner.query(`CREATE TABLE "availability_services_accepted_service" ("availabilityId" int NOT NULL, "serviceId" int NOT NULL, CONSTRAINT "PK_78d71c2116a3c22bf8d8fc76be1" PRIMARY KEY ("availabilityId", "serviceId"))`);
        await queryRunner.query(`CREATE INDEX "IDX_c8074600c3e53343e1209eca50" ON "availability_services_accepted_service" ("availabilityId") `);
        await queryRunner.query(`CREATE INDEX "IDX_569cce840042f3e61e989d5991" ON "availability_services_accepted_service" ("serviceId") `);
        await queryRunner.query(`INSERT INTO dayof_week (name, value) VALUES ('Sun', 0)`);
        await queryRunner.query(`INSERT INTO dayof_week (name, value) VALUES ('Mon', 1)`);
        await queryRunner.query(`INSERT INTO dayof_week (name, value) VALUES ('Tue', 2)`);
        await queryRunner.query(`INSERT INTO dayof_week (name, value) VALUES ('Wed', 3)`);
        await queryRunner.query(`INSERT INTO dayof_week (name, value) VALUES ('Thu', 4)`);
        await queryRunner.query(`INSERT INTO dayof_week (name, value) VALUES ('Fri', 5)`);
        await queryRunner.query(`INSERT INTO dayof_week (name, value) VALUES ('Sat', 6)`);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`DROP INDEX "IDX_569cce840042f3e61e989d5991" ON "availability_services_accepted_service"`);
        await queryRunner.query(`DROP INDEX "IDX_c8074600c3e53343e1209eca50" ON "availability_services_accepted_service"`);
        await queryRunner.query(`DROP TABLE "availability_services_accepted_service"`);
        await queryRunner.query(`DROP INDEX "IDX_8660fa9ef0644a06dd3938b3a3" ON "availability_days_of_week_dayof_week"`);
        await queryRunner.query(`DROP INDEX "IDX_7ebee65e5885edc96cac5f7ed2" ON "availability_days_of_week_dayof_week"`);
        await queryRunner.query(`DROP TABLE "availability_days_of_week_dayof_week"`);
        await queryRunner.query(`DROP TABLE "availability"`);
        await queryRunner.query(`DROP TABLE "dayof_week"`);
    }

}
