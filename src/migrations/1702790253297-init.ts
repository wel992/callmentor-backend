import { MigrationInterface, QueryRunner } from "typeorm";

export class Init1702790253297 implements MigrationInterface {
    name = 'Init1702790253297'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`CREATE TABLE \`company\` (\`id\` int NOT NULL AUTO_INCREMENT, \`name\` varchar(255) NOT NULL, \`createdAt\` timestamp(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6), \`updatedAt\` timestamp(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6) ON UPDATE CURRENT_TIMESTAMP(6), \`deletedAt\` timestamp(6) NULL, PRIMARY KEY (\`id\`)) ENGINE=InnoDB`);
        await queryRunner.query(`CREATE TABLE \`user_role\` (\`id\` int NOT NULL AUTO_INCREMENT, \`name\` varchar(255) NOT NULL, \`createdAt\` timestamp(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6), \`updatedAt\` timestamp(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6) ON UPDATE CURRENT_TIMESTAMP(6), \`deletedAt\` timestamp(6) NULL, PRIMARY KEY (\`id\`)) ENGINE=InnoDB`);
        await queryRunner.query(`CREATE TABLE \`user\` (\`id\` int NOT NULL AUTO_INCREMENT, \`email\` varchar(255) NOT NULL, \`passwordHashed\` varchar(255) NOT NULL, \`firstName\` varchar(255) NOT NULL, \`lastName\` varchar(255) NOT NULL, \`avatarId\` int NULL, \`isSuperadmin\` tinyint NOT NULL DEFAULT 0, \`loginAttempt\` int NOT NULL DEFAULT 0, \`verificationEmailAttempt\` int NOT NULL DEFAULT 0, \`createdAt\` timestamp(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6), \`updatedAt\` timestamp(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6) ON UPDATE CURRENT_TIMESTAMP(6), \`deletedAt\` timestamp(6) NULL, PRIMARY KEY (\`id\`)) ENGINE=InnoDB`);
        await queryRunner.query(`CREATE TABLE \`file\` (\`id\` int NOT NULL AUTO_INCREMENT, \`createdById\` int NOT NULL, \`name\` varchar(255) NOT NULL, \`size\` varchar(255) NOT NULL, \`location\` varchar(255) NOT NULL, \`createdAt\` timestamp(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6), \`updatedAt\` timestamp(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6) ON UPDATE CURRENT_TIMESTAMP(6), \`deletedAt\` timestamp(6) NULL, PRIMARY KEY (\`id\`)) ENGINE=InnoDB`);
        await queryRunner.query(`CREATE TABLE \`degree\` (\`id\` int NOT NULL AUTO_INCREMENT, \`name\` varchar(255) NOT NULL, \`createdAt\` timestamp(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6), \`updatedAt\` timestamp(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6) ON UPDATE CURRENT_TIMESTAMP(6), \`deletedAt\` timestamp(6) NULL, PRIMARY KEY (\`id\`)) ENGINE=InnoDB`);
        await queryRunner.query(`CREATE TABLE \`one_time_password\` (\`id\` int NOT NULL AUTO_INCREMENT, \`passwordHash\` varchar(255) NOT NULL, \`expire\` datetime NOT NULL, \`email\` varchar(255) NOT NULL, \`createdAt\` timestamp(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6), \`updatedAt\` timestamp(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6) ON UPDATE CURRENT_TIMESTAMP(6), PRIMARY KEY (\`id\`)) ENGINE=InnoDB`);
        await queryRunner.query(`CREATE TABLE \`field\` (\`id\` int NOT NULL AUTO_INCREMENT, \`name\` varchar(255) NOT NULL, \`createdAt\` timestamp(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6), \`updatedAt\` timestamp(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6) ON UPDATE CURRENT_TIMESTAMP(6), \`deletedAt\` timestamp(6) NULL, PRIMARY KEY (\`id\`)) ENGINE=InnoDB`);
        await queryRunner.query(`CREATE TABLE \`location\` (\`id\` int NOT NULL AUTO_INCREMENT, \`city\` varchar(255) NOT NULL, \`createdAt\` timestamp(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6), \`updatedAt\` timestamp(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6) ON UPDATE CURRENT_TIMESTAMP(6), \`deletedAt\` timestamp(6) NULL, PRIMARY KEY (\`id\`)) ENGINE=InnoDB`);
        await queryRunner.query(`CREATE TABLE \`service_type\` (\`id\` int NOT NULL AUTO_INCREMENT, \`name\` varchar(255) NOT NULL, \`createdAt\` timestamp(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6), \`updatedAt\` timestamp(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6) ON UPDATE CURRENT_TIMESTAMP(6), \`deletedAt\` timestamp(6) NULL, PRIMARY KEY (\`id\`)) ENGINE=InnoDB`);
        await queryRunner.query(`CREATE TABLE \`timeslot\` (\`id\` int NOT NULL AUTO_INCREMENT, \`mentorId\` int NOT NULL, \`start\` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP, \`end\` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP, \`createdAt\` timestamp(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6), \`updatedAt\` timestamp(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6) ON UPDATE CURRENT_TIMESTAMP(6), \`deletedAt\` timestamp(6) NULL, PRIMARY KEY (\`id\`)) ENGINE=InnoDB`);
        await queryRunner.query(`CREATE TABLE \`service\` (\`id\` int NOT NULL AUTO_INCREMENT, \`mentorId\` int NOT NULL, \`serviceTypeId\` int NOT NULL, \`description\` varchar(255) NOT NULL, \`duration\` int NOT NULL, \`price\` decimal(10,2) NOT NULL, \`createdAt\` timestamp(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6), \`updatedAt\` timestamp(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6) ON UPDATE CURRENT_TIMESTAMP(6), \`deletedAt\` timestamp(6) NULL, PRIMARY KEY (\`id\`)) ENGINE=InnoDB`);
        await queryRunner.query(`CREATE TABLE \`job_title\` (\`id\` int NOT NULL AUTO_INCREMENT, \`name\` varchar(255) NOT NULL, \`createdAt\` timestamp(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6), \`updatedAt\` timestamp(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6) ON UPDATE CURRENT_TIMESTAMP(6), \`deletedAt\` timestamp(6) NULL, PRIMARY KEY (\`id\`)) ENGINE=InnoDB`);
        await queryRunner.query(`CREATE TABLE \`mentor\` (\`id\` int NOT NULL AUTO_INCREMENT, \`userId\` int NOT NULL, \`jobTitleId\` int NULL, \`fieldId\` int NULL, \`companyId\` int NULL, \`locationId\` int NULL, \`entryDate\` datetime NULL, \`linkedinUrl\` varchar(255) NULL, \`createdAt\` timestamp(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6), \`updatedAt\` timestamp(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6) ON UPDATE CURRENT_TIMESTAMP(6), \`deletedAt\` timestamp(6) NULL, PRIMARY KEY (\`id\`)) ENGINE=InnoDB`);
        await queryRunner.query(`CREATE TABLE \`school\` (\`id\` int NOT NULL AUTO_INCREMENT, \`name\` varchar(255) NOT NULL, \`createdAt\` timestamp(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6), \`updatedAt\` timestamp(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6) ON UPDATE CURRENT_TIMESTAMP(6), \`deletedAt\` timestamp(6) NULL, PRIMARY KEY (\`id\`)) ENGINE=InnoDB`);
        await queryRunner.query(`CREATE TABLE \`mentee\` (\`id\` int NOT NULL AUTO_INCREMENT, \`userId\` int NOT NULL, \`schoolId\` int NULL, \`degreeId\` int NULL, \`fieldId\` int NULL, \`graduateAt\` datetime NULL, \`linkedinUrl\` varchar(255) NULL, \`createdAt\` timestamp(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6), \`updatedAt\` timestamp(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6) ON UPDATE CURRENT_TIMESTAMP(6), \`deletedAt\` timestamp(6) NULL, PRIMARY KEY (\`id\`)) ENGINE=InnoDB`);
        await queryRunner.query(`CREATE TABLE \`permission\` (\`id\` int NOT NULL AUTO_INCREMENT, \`userRoleId\` int NOT NULL, \`entity\` varchar(255) NOT NULL, \`canCreate\` tinyint NOT NULL DEFAULT 0, \`canUpdate\` tinyint NOT NULL DEFAULT 0, \`canRead\` tinyint NOT NULL DEFAULT 0, \`canDelete\` tinyint NOT NULL DEFAULT 0, \`createdAt\` timestamp(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6), \`updatedAt\` timestamp(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6) ON UPDATE CURRENT_TIMESTAMP(6), \`deletedAt\` timestamp(6) NULL, PRIMARY KEY (\`id\`)) ENGINE=InnoDB`);
        await queryRunner.query(`CREATE TABLE \`user_user_roles_user_role\` (\`userId\` int NOT NULL, \`userRoleId\` int NOT NULL, INDEX \`IDX_7283710ea40464575a32cbbc2b\` (\`userId\`), INDEX \`IDX_dee686d373e92c6414114a1a51\` (\`userRoleId\`), PRIMARY KEY (\`userId\`, \`userRoleId\`)) ENGINE=InnoDB`);
        await queryRunner.query(`CREATE TABLE \`timeslot_services_accepted_service\` (\`timeslotId\` int NOT NULL, \`serviceId\` int NOT NULL, INDEX \`IDX_ff20045a55d67b5a1b5e7928d3\` (\`timeslotId\`), INDEX \`IDX_4de961842f2f7b034224cfaaba\` (\`serviceId\`), PRIMARY KEY (\`timeslotId\`, \`serviceId\`)) ENGINE=InnoDB`);
        await queryRunner.query(`CREATE TABLE \`mentee_resumes_file\` (\`menteeId\` int NOT NULL, \`fileId\` int NOT NULL, INDEX \`IDX_f6b8fd78e67271f95a32bf4888\` (\`menteeId\`), INDEX \`IDX_df3de75d51fa403b3ba0e8b0b9\` (\`fileId\`), PRIMARY KEY (\`menteeId\`, \`fileId\`)) ENGINE=InnoDB`);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`DROP INDEX \`IDX_df3de75d51fa403b3ba0e8b0b9\` ON \`mentee_resumes_file\``);
        await queryRunner.query(`DROP INDEX \`IDX_f6b8fd78e67271f95a32bf4888\` ON \`mentee_resumes_file\``);
        await queryRunner.query(`DROP TABLE \`mentee_resumes_file\``);
        await queryRunner.query(`DROP INDEX \`IDX_4de961842f2f7b034224cfaaba\` ON \`timeslot_services_accepted_service\``);
        await queryRunner.query(`DROP INDEX \`IDX_ff20045a55d67b5a1b5e7928d3\` ON \`timeslot_services_accepted_service\``);
        await queryRunner.query(`DROP TABLE \`timeslot_services_accepted_service\``);
        await queryRunner.query(`DROP INDEX \`IDX_dee686d373e92c6414114a1a51\` ON \`user_user_roles_user_role\``);
        await queryRunner.query(`DROP INDEX \`IDX_7283710ea40464575a32cbbc2b\` ON \`user_user_roles_user_role\``);
        await queryRunner.query(`DROP TABLE \`user_user_roles_user_role\``);
        await queryRunner.query(`DROP TABLE \`permission\``);
        await queryRunner.query(`DROP TABLE \`mentee\``);
        await queryRunner.query(`DROP TABLE \`school\``);
        await queryRunner.query(`DROP TABLE \`mentor\``);
        await queryRunner.query(`DROP TABLE \`job_title\``);
        await queryRunner.query(`DROP TABLE \`service\``);
        await queryRunner.query(`DROP TABLE \`timeslot\``);
        await queryRunner.query(`DROP TABLE \`service_type\``);
        await queryRunner.query(`DROP TABLE \`location\``);
        await queryRunner.query(`DROP TABLE \`field\``);
        await queryRunner.query(`DROP TABLE \`one_time_password\``);
        await queryRunner.query(`DROP TABLE \`degree\``);
        await queryRunner.query(`DROP TABLE \`file\``);
        await queryRunner.query(`DROP TABLE \`user\``);
        await queryRunner.query(`DROP TABLE \`user_role\``);
        await queryRunner.query(`DROP TABLE \`company\``);
    }

}
