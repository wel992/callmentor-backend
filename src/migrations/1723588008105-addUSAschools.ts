import { MigrationInterface, QueryRunner } from "typeorm";
import * as fs from 'fs';
import * as readline from 'readline'
export class AddUSAschools1723588008105 implements MigrationInterface {
    name = 'AddUSAschools1723588008105'

    public async up(queryRunner: QueryRunner): Promise<void> {
        //school.json is a json array, containing the universities around the world with email domains
        const filePath = 'src/migrations/pre-fill-data/school.json'
        const schoolJsonArrayResult = JSON.parse(fs.readFileSync(filePath, 'utf8'));
        var query = "insert into school (name, emailPostfix) values "
        var counter = 0;
        for (var line in schoolJsonArrayResult) {
            //Only pick the US universities
            if(schoolJsonArrayResult[line].alpha_two_code != "US"){
                continue;
            }
            var nameWithDoubleQuote = schoolJsonArrayResult[line].name.replace(/'/g, "''");
            var domainWithDoubleQuote = schoolJsonArrayResult[line].domains[0].replace(/'/g, "''");
            query = query + "('" + nameWithDoubleQuote + "', '" + domainWithDoubleQuote + "'),"
            counter = counter + 1;
            if(counter >= 1000){
                counter = 0;
                query = query.slice(0, -1); 
                await queryRunner.query(query);
                var query = "insert into school (name, emailPostfix) values "
            }
        }
        query = query.slice(0, -1); 
        await queryRunner.query(query);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`TRUNCATE TABLE "school"`);
    }

}
