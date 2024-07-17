import { MigrationInterface, QueryRunner } from "typeorm";

export class Init1704916787638 implements MigrationInterface {
    name = 'Init1704916787638'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`CREATE TABLE "degree" ("id" int NOT NULL IDENTITY(1,1), "name" nvarchar(255) NOT NULL, "createdAt" datetime2 NOT NULL CONSTRAINT "DF_95810f08784e092c3e7dce23611" DEFAULT getdate(), "updatedAt" datetime2 NOT NULL CONSTRAINT "DF_2fd05840287578f8d9a76a44fa2" DEFAULT getdate(), "deletedAt" datetime2, CONSTRAINT "PK_98a6bfd72670bddb790a13cbca1" PRIMARY KEY ("id"))`);
        await queryRunner.query(`CREATE TABLE "job_title" ("id" int NOT NULL IDENTITY(1,1), "name" nvarchar(255) NOT NULL, "createdAt" datetime2 NOT NULL CONSTRAINT "DF_7344ce9d18856db66e795c50b6e" DEFAULT getdate(), "updatedAt" datetime2 NOT NULL CONSTRAINT "DF_d8dedd97f873ea26264ab594f48" DEFAULT getdate(), "deletedAt" datetime2, CONSTRAINT "PK_f4a25e61046136fe5ee0e92827d" PRIMARY KEY ("id"))`);
        await queryRunner.query(`CREATE TABLE "user_role" ("id" int NOT NULL IDENTITY(1,1), "name" nvarchar(255) NOT NULL, "createdAt" datetime2 NOT NULL CONSTRAINT "DF_01757362761f9c16942cf68edce" DEFAULT getdate(), "updatedAt" datetime2 NOT NULL CONSTRAINT "DF_e4248ad4ce1cd00aea4973cc4dd" DEFAULT getdate(), "deletedAt" datetime2, CONSTRAINT "PK_fb2e442d14add3cefbdf33c4561" PRIMARY KEY ("id"))`);
        await queryRunner.query(`CREATE TABLE "user" ("id" int NOT NULL IDENTITY(1,1), "email" nvarchar(255) NOT NULL, "passwordHashed" nvarchar(255) NOT NULL, "firstName" nvarchar(255), "lastName" nvarchar(255), "avatarId" int, "isSuperadmin" bit NOT NULL CONSTRAINT "DF_06f523476f738ee9c3dbefc5dcf" DEFAULT 0, "loginAttempt" int NOT NULL CONSTRAINT "DF_5b8704ef113132ca8ca068ecd6f" DEFAULT 0, "verificationEmailAttempt" int NOT NULL CONSTRAINT "DF_2b199a94a32312bd46343323276" DEFAULT 0, "createdAt" datetime2 NOT NULL CONSTRAINT "DF_e11e649824a45d8ed01d597fd93" DEFAULT getdate(), "updatedAt" datetime2 NOT NULL CONSTRAINT "DF_80ca6e6ef65fb9ef34ea8c90f42" DEFAULT getdate(), "deletedAt" datetime2, CONSTRAINT "PK_cace4a159ff9f2512dd42373760" PRIMARY KEY ("id"))`);
        await queryRunner.query(`CREATE TABLE "file" ("id" int NOT NULL IDENTITY(1,1), "createdById" int NOT NULL, "name" nvarchar(255) NOT NULL, "size" nvarchar(255) NOT NULL, "location" nvarchar(255) NOT NULL, "createdAt" datetime2 NOT NULL CONSTRAINT "DF_18a0ad156828b598fcef5702090" DEFAULT getdate(), "updatedAt" datetime2 NOT NULL CONSTRAINT "DF_d336bee718f4b96da84e8a2b1c5" DEFAULT getdate(), "deletedAt" datetime2, CONSTRAINT "PK_36b46d232307066b3a2c9ea3a1d" PRIMARY KEY ("id"))`);
        await queryRunner.query(`CREATE TABLE "location" ("id" int NOT NULL IDENTITY(1,1), "city" nvarchar(255) NOT NULL, "createdAt" datetime2 NOT NULL CONSTRAINT "DF_09dee1a3d42723079bd45577916" DEFAULT getdate(), "updatedAt" datetime2 NOT NULL CONSTRAINT "DF_b21f4d902db7cc1c5db2e86d3d1" DEFAULT getdate(), "deletedAt" datetime2, CONSTRAINT "PK_876d7bdba03c72251ec4c2dc827" PRIMARY KEY ("id"))`);
        await queryRunner.query(`CREATE TABLE "meeting_status" ("id" int NOT NULL IDENTITY(1,1), "name" nvarchar(255) NOT NULL, "createdAt" datetime2 NOT NULL CONSTRAINT "DF_2b32a517870c76d3c5fe624482d" DEFAULT getdate(), "updatedAt" datetime2 NOT NULL CONSTRAINT "DF_17940625c43d6090b4ac25a677c" DEFAULT getdate(), "deletedAt" datetime2, CONSTRAINT "PK_4d088e958106b6ff3b01a1d45f7" PRIMARY KEY ("id"))`);
        await queryRunner.query(`CREATE TABLE "field" ("id" int NOT NULL IDENTITY(1,1), "name" nvarchar(255) NOT NULL, "createdAt" datetime2 NOT NULL CONSTRAINT "DF_b743da1a9fc251319cbcce3fec2" DEFAULT getdate(), "updatedAt" datetime2 NOT NULL CONSTRAINT "DF_c9b7a2047e95fb533032633df38" DEFAULT getdate(), "deletedAt" datetime2, CONSTRAINT "PK_39379bba786d7a75226b358f81e" PRIMARY KEY ("id"))`);
        await queryRunner.query(`CREATE TABLE "company" ("id" int NOT NULL IDENTITY(1,1), "name" nvarchar(255) NOT NULL, "createdAt" datetime2 NOT NULL CONSTRAINT "DF_dbd45d4f25e03ce493fcbc551d6" DEFAULT getdate(), "updatedAt" datetime2 NOT NULL CONSTRAINT "DF_a0014ec13facc282bb2595128e7" DEFAULT getdate(), "deletedAt" datetime2, CONSTRAINT "PK_056f7854a7afdba7cbd6d45fc20" PRIMARY KEY ("id"))`);
        await queryRunner.query(`CREATE TABLE "service_type" ("id" int NOT NULL IDENTITY(1,1), "name" nvarchar(255) NOT NULL, "createdAt" datetime2 NOT NULL CONSTRAINT "DF_95058e0b824e0351eacfca96108" DEFAULT getdate(), "updatedAt" datetime2 NOT NULL CONSTRAINT "DF_f9deab55987e4fc5e704e99018a" DEFAULT getdate(), "deletedAt" datetime2, CONSTRAINT "PK_0a11a8d444eff1346826caed987" PRIMARY KEY ("id"))`);
        await queryRunner.query(`CREATE TABLE "timeslot" ("id" int NOT NULL IDENTITY(1,1), "mentorId" int NOT NULL, "start" datetime NOT NULL CONSTRAINT "DF_aefdd77015fad31e887b1b14ace" DEFAULT GETDATE(), "end" datetime NOT NULL CONSTRAINT "DF_342977abc579faceab33a003266" DEFAULT GETDATE(), "createdAt" datetime2 NOT NULL CONSTRAINT "DF_70c3b8cfa22d7c352755b76a99f" DEFAULT getdate(), "updatedAt" datetime2 NOT NULL CONSTRAINT "DF_2e37252d764ffd83c8d9dc378be" DEFAULT getdate(), "deletedAt" datetime2, CONSTRAINT "PK_cd8bca557ee1eb5b090b9e63009" PRIMARY KEY ("id"))`);
        await queryRunner.query(`CREATE TABLE "service" ("id" int NOT NULL IDENTITY(1,1), "mentorId" int NOT NULL, "serviceTypeId" int NOT NULL, "description" varchar(5000), "duration" int NOT NULL, "price" decimal(10,2) NOT NULL, "createdAt" datetime2 NOT NULL CONSTRAINT "DF_3c13d7f406efc52948ef9cfb0d5" DEFAULT getdate(), "updatedAt" datetime2 NOT NULL CONSTRAINT "DF_9a70ee0704374ebad2e4aea6172" DEFAULT getdate(), "deletedAt" datetime2, CONSTRAINT "PK_85a21558c006647cd76fdce044b" PRIMARY KEY ("id"))`);
        await queryRunner.query(`CREATE TABLE "mentor_status" ("id" int NOT NULL IDENTITY(1,1), "name" nvarchar(255) NOT NULL, "createdAt" datetime2 NOT NULL CONSTRAINT "DF_a04eb97200be4d2afae8e3bfba3" DEFAULT getdate(), "updatedAt" datetime2 NOT NULL CONSTRAINT "DF_a14f599923691b524b04c7c1094" DEFAULT getdate(), "deletedAt" datetime2, CONSTRAINT "PK_df8babb915f3231702ec6e7c51c" PRIMARY KEY ("id"))`);
        await queryRunner.query(`CREATE TABLE "work_permit_type" ("id" int NOT NULL IDENTITY(1,1), "name" nvarchar(255) NOT NULL, "createdAt" datetime2 NOT NULL CONSTRAINT "DF_3260679b58bdd2ac6d301f294e2" DEFAULT getdate(), "updatedAt" datetime2 NOT NULL CONSTRAINT "DF_e77f417a614904eca9c1bbbb9be" DEFAULT getdate(), "deletedAt" datetime2, CONSTRAINT "PK_96e59bec4c2b8229db9935c6dea" PRIMARY KEY ("id"))`);
        await queryRunner.query(`CREATE TABLE "mentor" ("id" int NOT NULL IDENTITY(1,1), "userId" int NOT NULL, "mentorStatusId" int NOT NULL CONSTRAINT "DF_209d6af60194691ace6bdaee46e" DEFAULT 1, "jobOfferId" int, "workPermitId" int, "workPermitTypeId" int, "jobTitleId" int, "fieldId" int, "companyId" int, "locationId" int, "entryDate" datetime, "linkedinUrl" varchar(255), "description" varchar(5000), "createdAt" datetime2 NOT NULL CONSTRAINT "DF_fb165b0e9df0ce1b85f0d4e97bf" DEFAULT getdate(), "updatedAt" datetime2 NOT NULL CONSTRAINT "DF_e0d82057b010ddb495227829db0" DEFAULT getdate(), "deletedAt" datetime2, CONSTRAINT "PK_9fcebd0a40237e9b6defcbd9d74" PRIMARY KEY ("id"))`);
        await queryRunner.query(`CREATE TABLE "school" ("id" int NOT NULL IDENTITY(1,1), "name" nvarchar(255) NOT NULL, "createdAt" datetime2 NOT NULL CONSTRAINT "DF_841beb7b6b5cb5b0a7434f800aa" DEFAULT getdate(), "updatedAt" datetime2 NOT NULL CONSTRAINT "DF_3ab76462c892376868e0c2b5aae" DEFAULT getdate(), "deletedAt" datetime2, CONSTRAINT "PK_57836c3fe2f2c7734b20911755e" PRIMARY KEY ("id"))`);
        await queryRunner.query(`CREATE TABLE "mentee" ("id" int NOT NULL IDENTITY(1,1), "userId" int NOT NULL, "schoolId" int, "degreeId" int, "fieldId" int, "graduateAt" datetime, "linkedinUrl" varchar(255), "createdAt" datetime2 NOT NULL CONSTRAINT "DF_569accea26e22eadb733ade9629" DEFAULT getdate(), "updatedAt" datetime2 NOT NULL CONSTRAINT "DF_7d71079861fc5fce842a8fc2a17" DEFAULT getdate(), "deletedAt" datetime2, CONSTRAINT "PK_ff7d24b6bfee561452e7c31c04c" PRIMARY KEY ("id"))`);
        await queryRunner.query(`CREATE TABLE "order" ("id" int NOT NULL IDENTITY(1,1), "userId" int NOT NULL, "createdAt" datetime2 NOT NULL CONSTRAINT "DF_7bb07d3c6e225d75d8418380f11" DEFAULT getdate(), "updatedAt" datetime2 NOT NULL CONSTRAINT "DF_23db16cabddb9d10a73b5287bf8" DEFAULT getdate(), "deletedAt" datetime2, CONSTRAINT "PK_1031171c13130102495201e3e20" PRIMARY KEY ("id"))`);
        await queryRunner.query(`CREATE TABLE "meeting" ("id" int NOT NULL IDENTITY(1,1), "meetingStatusId" int NOT NULL, "mentorId" int NOT NULL, "menteeId" int NOT NULL, "start" datetime NOT NULL CONSTRAINT "DF_a7b43f468aa156ac32f9ac0c9f0" DEFAULT GETDATE(), "end" datetime NOT NULL CONSTRAINT "DF_63cd15161b8a31565a1e5d55675" DEFAULT GETDATE(), "serviceId" int NOT NULL, "orderId" int NOT NULL, "preMeetingComment" varchar(5000), "meetingUrl" nvarchar(255) NOT NULL, "createdAt" datetime2 NOT NULL CONSTRAINT "DF_25fad03cfc2bf2939a18b9a0499" DEFAULT getdate(), "updatedAt" datetime2 NOT NULL CONSTRAINT "DF_5b37a7f445b89afb85d34553a6b" DEFAULT getdate(), "deletedAt" datetime2, CONSTRAINT "PK_dccaf9e4c0e39067d82ccc7bb83" PRIMARY KEY ("id"))`);
        await queryRunner.query(`CREATE TABLE "permission" ("id" int NOT NULL IDENTITY(1,1), "userRoleId" int NOT NULL, "entity" nvarchar(255) NOT NULL, "canCreate" bit NOT NULL CONSTRAINT "DF_21ea47bc082267b10d2b9b9c39d" DEFAULT 0, "canUpdate" bit NOT NULL CONSTRAINT "DF_2410810be954abe2d35abd6c13e" DEFAULT 0, "canRead" bit NOT NULL CONSTRAINT "DF_5acb88fa80a2c62a915277cbfd0" DEFAULT 0, "canDelete" bit NOT NULL CONSTRAINT "DF_e3c91e149eb8e393864946081a5" DEFAULT 0, "createdAt" datetime2 NOT NULL CONSTRAINT "DF_142268069f3d66724609cf04596" DEFAULT getdate(), "updatedAt" datetime2 NOT NULL CONSTRAINT "DF_78810226b7f48de83503a03375a" DEFAULT getdate(), "deletedAt" datetime2, CONSTRAINT "PK_3b8b97af9d9d8807e41e6f48362" PRIMARY KEY ("id"))`);
        await queryRunner.query(`CREATE TABLE "one_time_password" ("id" int NOT NULL IDENTITY(1,1), "passwordHash" nvarchar(255) NOT NULL, "expire" datetime NOT NULL, "email" nvarchar(255) NOT NULL, "createdAt" datetime2 NOT NULL CONSTRAINT "DF_5a8b1aaa00a2dafaf1590aee0da" DEFAULT getdate(), "updatedAt" datetime2 NOT NULL CONSTRAINT "DF_a80efc33515b8b32d20fc860d86" DEFAULT getdate(), CONSTRAINT "PK_6aa80a21a6822be4a9d8b5c7d5e" PRIMARY KEY ("id"))`);
        await queryRunner.query(`CREATE TABLE "user_user_roles_user_role" ("userId" int NOT NULL, "userRoleId" int NOT NULL, CONSTRAINT "PK_900fe90d9f9761866c3675b5d76" PRIMARY KEY ("userId", "userRoleId"))`);
        await queryRunner.query(`CREATE INDEX "IDX_7283710ea40464575a32cbbc2b" ON "user_user_roles_user_role" ("userId") `);
        await queryRunner.query(`CREATE INDEX "IDX_dee686d373e92c6414114a1a51" ON "user_user_roles_user_role" ("userRoleId") `);
        await queryRunner.query(`CREATE TABLE "timeslot_services_accepted_service" ("timeslotId" int NOT NULL, "serviceId" int NOT NULL, CONSTRAINT "PK_1612fe0ed3b024dc6b6c4744c69" PRIMARY KEY ("timeslotId", "serviceId"))`);
        await queryRunner.query(`CREATE INDEX "IDX_ff20045a55d67b5a1b5e7928d3" ON "timeslot_services_accepted_service" ("timeslotId") `);
        await queryRunner.query(`CREATE INDEX "IDX_4de961842f2f7b034224cfaaba" ON "timeslot_services_accepted_service" ("serviceId") `);
        await queryRunner.query(`CREATE TABLE "mentee_resumes_file" ("menteeId" int NOT NULL, "fileId" int NOT NULL, CONSTRAINT "PK_3d055957c8bd31181e4fce1011e" PRIMARY KEY ("menteeId", "fileId"))`);
        await queryRunner.query(`CREATE INDEX "IDX_f6b8fd78e67271f95a32bf4888" ON "mentee_resumes_file" ("menteeId") `);
        await queryRunner.query(`CREATE INDEX "IDX_df3de75d51fa403b3ba0e8b0b9" ON "mentee_resumes_file" ("fileId") `);
        await queryRunner.query(`insert into user_role (name) values ('Admin')`);
        await queryRunner.query(`insert into user_role (name) values ('Mentor')`);
        await queryRunner.query(`insert into user_role (name) values ('Mentee')`);
        await queryRunner.query(`insert into user_role (name) values ('Base')`);
        await queryRunner.query(`insert into meeting_status (name) values ('Upcoming')`);
        await queryRunner.query(`insert into meeting_status (name) values ('Completed')`);
        await queryRunner.query(`insert into meeting_status (name) values ('Cancelled')`);
        await queryRunner.query(`insert into meeting_status (name) values ('Rescheduling')`);
        await queryRunner.query(`insert into mentor_status (name) values ('Profiling')`);
        await queryRunner.query(`insert into mentor_status (name) values ('Reviewing')`);
        await queryRunner.query(`insert into mentor_status (name) values ('Training')`);
        await queryRunner.query(`insert into mentor_status (name) values ('Adding Availability')`);
        await queryRunner.query(`insert into mentor_status (name) values ('Connecting Payout')`);
        await queryRunner.query(`insert into mentor_status (name) values ('Done')`);
        await queryRunner.query(`insert into work_permit_type (name) values ('Work Permit')`);
        await queryRunner.query(`insert into work_permit_type (name) values ('Permanent Resident')`);
        await queryRunner.query(`insert into work_permit_type (name) values ('Citizen')`);
        await queryRunner.query(`insert into degree (name) values ('Bachelor Students')`);
        await queryRunner.query(`insert into degree (name) values ('Master Students')`);
        await queryRunner.query(`insert into degree (name) values ('PhD Students')`);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`DROP INDEX "IDX_df3de75d51fa403b3ba0e8b0b9" ON "mentee_resumes_file"`);
        await queryRunner.query(`DROP INDEX "IDX_f6b8fd78e67271f95a32bf4888" ON "mentee_resumes_file"`);
        await queryRunner.query(`DROP TABLE "mentee_resumes_file"`);
        await queryRunner.query(`DROP INDEX "IDX_4de961842f2f7b034224cfaaba" ON "timeslot_services_accepted_service"`);
        await queryRunner.query(`DROP INDEX "IDX_ff20045a55d67b5a1b5e7928d3" ON "timeslot_services_accepted_service"`);
        await queryRunner.query(`DROP TABLE "timeslot_services_accepted_service"`);
        await queryRunner.query(`DROP INDEX "IDX_dee686d373e92c6414114a1a51" ON "user_user_roles_user_role"`);
        await queryRunner.query(`DROP INDEX "IDX_7283710ea40464575a32cbbc2b" ON "user_user_roles_user_role"`);
        await queryRunner.query(`DROP TABLE "user_user_roles_user_role"`);
        await queryRunner.query(`DROP TABLE "one_time_password"`);
        await queryRunner.query(`DROP TABLE "permission"`);
        await queryRunner.query(`DROP TABLE "meeting"`);
        await queryRunner.query(`DROP TABLE "order"`);
        await queryRunner.query(`DROP TABLE "mentee"`);
        await queryRunner.query(`DROP TABLE "school"`);
        await queryRunner.query(`DROP TABLE "mentor"`);
        await queryRunner.query(`DROP TABLE "work_permit_type"`);
        await queryRunner.query(`DROP TABLE "mentor_status"`);
        await queryRunner.query(`DROP TABLE "service"`);
        await queryRunner.query(`DROP TABLE "timeslot"`);
        await queryRunner.query(`DROP TABLE "service_type"`);
        await queryRunner.query(`DROP TABLE "company"`);
        await queryRunner.query(`DROP TABLE "field"`);
        await queryRunner.query(`DROP TABLE "meeting_status"`);
        await queryRunner.query(`DROP TABLE "location"`);
        await queryRunner.query(`DROP TABLE "file"`);
        await queryRunner.query(`DROP TABLE "user"`);
        await queryRunner.query(`DROP TABLE "user_role"`);
        await queryRunner.query(`DROP TABLE "job_title"`);
        await queryRunner.query(`DROP TABLE "degree"`);
    }

}
