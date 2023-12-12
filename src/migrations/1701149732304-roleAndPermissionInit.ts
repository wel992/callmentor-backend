import { MigrationInterface, QueryRunner } from "typeorm";

export class RoleAndPermissionInit1701149732304 implements MigrationInterface {
    name = 'RoleAndPermissionInit1701149732304'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`CREATE TABLE \`user_role\` (\`id\` int NOT NULL AUTO_INCREMENT, \`name\` varchar(255) NOT NULL, \`createdAt\` timestamp(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6), \`updatedAt\` timestamp(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6) ON UPDATE CURRENT_TIMESTAMP(6), \`deletedAt\` timestamp(6) NULL, PRIMARY KEY (\`id\`)) ENGINE=InnoDB`);
        await queryRunner.query(`CREATE TABLE \`permission\` (\`id\` int NOT NULL AUTO_INCREMENT, \`userRoleId\` int NOT NULL, \`entity\` varchar(255) NOT NULL, \`canCreate\` tinyint NOT NULL DEFAULT 0, \`canUpdate\` tinyint NOT NULL DEFAULT 0, \`canRead\` tinyint NOT NULL DEFAULT 0, \`canDelete\` tinyint NOT NULL DEFAULT 0, \`createdAt\` timestamp(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6), \`updatedAt\` timestamp(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6) ON UPDATE CURRENT_TIMESTAMP(6), \`deletedAt\` timestamp(6) NULL, PRIMARY KEY (\`id\`)) ENGINE=InnoDB`);
        await queryRunner.query(`CREATE TABLE \`user_user_roles_user_role\` (\`userId\` int NOT NULL, \`userRoleId\` int NOT NULL, INDEX \`IDX_7283710ea40464575a32cbbc2b\` (\`userId\`), INDEX \`IDX_dee686d373e92c6414114a1a51\` (\`userRoleId\`), PRIMARY KEY (\`userId\`, \`userRoleId\`)) ENGINE=InnoDB`);
        await queryRunner.query(`ALTER TABLE \`permission\` ADD CONSTRAINT \`FK_c26d027f93b484006ab9bffdb51\` FOREIGN KEY (\`userRoleId\`) REFERENCES \`user_role\`(\`id\`) ON DELETE NO ACTION ON UPDATE NO ACTION`);
        await queryRunner.query(`ALTER TABLE \`user_user_roles_user_role\` ADD CONSTRAINT \`FK_7283710ea40464575a32cbbc2b8\` FOREIGN KEY (\`userId\`) REFERENCES \`user\`(\`id\`) ON DELETE CASCADE ON UPDATE CASCADE`);
        await queryRunner.query(`ALTER TABLE \`user_user_roles_user_role\` ADD CONSTRAINT \`FK_dee686d373e92c6414114a1a511\` FOREIGN KEY (\`userRoleId\`) REFERENCES \`user_role\`(\`id\`) ON DELETE CASCADE ON UPDATE CASCADE`);
        await queryRunner.query(`INSERT INTO \`user_role\` (name) values ('Admin')`);
        await queryRunner.query(`INSERT INTO \`user_role\` (name) values ('Mentor')`);
        await queryRunner.query(`INSERT INTO \`user_role\` (name) values ('Mentee')`);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE \`user_user_roles_user_role\` DROP FOREIGN KEY \`FK_dee686d373e92c6414114a1a511\``);
        await queryRunner.query(`ALTER TABLE \`user_user_roles_user_role\` DROP FOREIGN KEY \`FK_7283710ea40464575a32cbbc2b8\``);
        await queryRunner.query(`ALTER TABLE \`permission\` DROP FOREIGN KEY \`FK_c26d027f93b484006ab9bffdb51\``);
        await queryRunner.query(`DROP INDEX \`IDX_dee686d373e92c6414114a1a51\` ON \`user_user_roles_user_role\``);
        await queryRunner.query(`DROP INDEX \`IDX_7283710ea40464575a32cbbc2b\` ON \`user_user_roles_user_role\``);
        await queryRunner.query(`DROP TABLE \`user_user_roles_user_role\``);
        await queryRunner.query(`DROP TABLE \`permission\``);
        await queryRunner.query(`DROP TABLE \`user_role\``);
    }

}
