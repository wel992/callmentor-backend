import { MigrationInterface, QueryRunner } from "typeorm";
import * as fs from 'fs';
import * as readline from 'readline'

export class fillData1712960640936 implements MigrationInterface {
    name = 'fillData1712960640936'

    public async up(queryRunner: QueryRunner): Promise<void> {
        
        var fileStream = fs.createReadStream('src/migrations/pre-fill-data/expertise.txt');
        var rl = readline.createInterface({
            input: fileStream,
            crlfDelay: Infinity
        });
        // Note: we use the crlfDelay option to recognize all instances of CR LF
        // ('\r\n') in input.txt as a single line break.
        var query = "insert into expertise (name) values "
        var counter = 0;
        for await (const line of rl) {
            var lineWithDoubleQuote = line.replace(/'/g, "''");
            query = query + "('" + lineWithDoubleQuote + "'),"
            counter = counter + 1;
            //SQL Server only allow to insert up to 1000 row at one query. 
            if(counter >= 1000){
                counter = 0;
                //Remove last ','
                query = query.slice(0, -1); 
                await queryRunner.query(query);
                var query = "insert into expertise (name) values "
            }
        }
        //Remove last ','
        query = query.slice(0, -1); 
        await queryRunner.query(query);

        fileStream = fs.createReadStream('src/migrations/pre-fill-data/company.txt');
        rl = readline.createInterface({
            input: fileStream,
            crlfDelay: Infinity
        });
        var query = "insert into company (name) values "
        var counter = 0;
        for await (const line of rl) {
            var lineWithDoubleQuote = line.replace(/'/g, "''");
            query = query + "('" + lineWithDoubleQuote + "'),"
            counter = counter + 1;
            if(counter >= 1000){
                counter = 0;
                query = query.slice(0, -1); 
                await queryRunner.query(query);
                var query = "insert into company (name) values "
            }
        }
        query = query.slice(0, -1); 
        await queryRunner.query(query);

        fileStream = fs.createReadStream('src/migrations/pre-fill-data/field.txt');
        rl = readline.createInterface({
            input: fileStream,
            crlfDelay: Infinity
        });
        var query = "insert into field (name) values "
        var counter = 0;
        for await (const line of rl) {
            var lineWithDoubleQuote = line.replace(/'/g, "''");
            query = query + "('" + lineWithDoubleQuote + "'),"
            counter = counter + 1;
            if(counter >= 1000){
                counter = 0;
                query = query.slice(0, -1); 
                await queryRunner.query(query);
                var query = "insert into field (name) values "
            }
        }
        query = query.slice(0, -1); 
        await queryRunner.query(query);

        fileStream = fs.createReadStream('src/migrations/pre-fill-data/job_title.txt');
        rl = readline.createInterface({
            input: fileStream,
            crlfDelay: Infinity
        });
        var query = "insert into job_title (name) values "
        var counter = 0;
        for await (const line of rl) {
            var lineWithDoubleQuote = line.replace(/'/g, "''");
            query = query + "('" + lineWithDoubleQuote + "'),"
            counter = counter + 1;
            if(counter >= 1000){
                counter = 0;
                query = query.slice(0, -1); 
                await queryRunner.query(query);
                var query = "insert into job_title (name) values "
            }
        }
        query = query.slice(0, -1); 
        await queryRunner.query(query);

        fileStream = fs.createReadStream('src/migrations/pre-fill-data/language.txt');
        rl = readline.createInterface({
            input: fileStream,
            crlfDelay: Infinity
        });
        var query = "insert into language (name) values "
        var counter = 0;
        for await (const line of rl) {
            var lineWithDoubleQuote = line.replace(/'/g, "''");
            query = query + "('" + lineWithDoubleQuote + "'),"
            counter = counter + 1;
            if(counter >= 1000){
                counter = 0;
                query = query.slice(0, -1); 
                await queryRunner.query(query);
                var query = "insert into language (name) values "
            }
        }
        query = query.slice(0, -1); 
        await queryRunner.query(query);

        fileStream = fs.createReadStream('src/migrations/pre-fill-data/location.txt');
        rl = readline.createInterface({
            input: fileStream,
            crlfDelay: Infinity
        });
        var query = "insert into location (city) values "
        var counter = 0;
        for await (const line of rl) {
            var lineWithDoubleQuote = line.replace(/'/g, "''");
            query = query + "('" + lineWithDoubleQuote + "'),"
            counter = counter + 1;
            if(counter >= 1000){
                counter = 0;
                query = query.slice(0, -1); 
                await queryRunner.query(query);
                var query = "insert into location (city) values "
            }
        }
        query = query.slice(0, -1); 
        await queryRunner.query(query);

        fileStream = fs.createReadStream('src/migrations/pre-fill-data/major.txt');
        rl = readline.createInterface({
            input: fileStream,
            crlfDelay: Infinity
        });
        var query = "insert into major (name) values "
        var counter = 0;
        for await (const line of rl) {
            var lineWithDoubleQuote = line.replace(/'/g, "''");
            query = query + "('" + lineWithDoubleQuote + "'),"
            counter = counter + 1;
            if(counter >= 1000){
                counter = 0;
                query = query.slice(0, -1); 
                await queryRunner.query(query);
                var query = "insert into major (name) values "
            }
        }
        query = query.slice(0, -1); 
        await queryRunner.query(query);

        //school.json is a json array, containing the universities around the world with email domains
        const filePath = 'src/migrations/pre-fill-data/school.json'
        const schoolJsonArrayResult = JSON.parse(fs.readFileSync(filePath, 'utf8'));
        var query = "insert into school (name, emailPostfix) values "
        var counter = 0;
        for (var line in schoolJsonArrayResult) {
            //Only pick the Canadian universities
            if(schoolJsonArrayResult[line].alpha_two_code != "CA"){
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
        
        await queryRunner.query(`TRUNCATE TABLE "expertise"`);
        await queryRunner.query(`TRUNCATE TABLE "company"`);
        await queryRunner.query(`TRUNCATE TABLE "field"`);
        await queryRunner.query(`TRUNCATE TABLE "job-title"`);
        await queryRunner.query(`TRUNCATE TABLE "language"`);
        await queryRunner.query(`TRUNCATE TABLE "location"`);
        await queryRunner.query(`TRUNCATE TABLE "major"`);
        await queryRunner.query(`TRUNCATE TABLE "school"`);
    }
}
