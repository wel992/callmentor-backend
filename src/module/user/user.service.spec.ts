import { Test, TestingModule } from '@nestjs/testing';
import { UserService } from './user.service';
import { TypeOrmModule, TypeOrmModuleOptions } from '@nestjs/typeorm';
import { User } from '@/entity/user.entity';
import { dataSourceOptions } from '@/mysqlDataSource';
import { fail } from 'assert';
import { ConsoleLogger, Logger } from '@nestjs/common';

/**
 * TODO: How to test a service which could be a pure function
 */
describe('UserService', () => {
    let service: UserService;
    let module: TestingModule;

    beforeAll(async () => {
        module = await Test.createTestingModule({
            providers: [UserService],
            imports: [
                TypeOrmModule.forRoot({
                    ...dataSourceOptions,
                    database: 'test_callmentor',
                    autoLoadEntities: true,
                    dropSchema: true,
                    logging: ['info'],
                } as TypeOrmModuleOptions),
                TypeOrmModule.forFeature([User]),
            ],
        })
            .setLogger(
                new ConsoleLogger('Test UserService', {
                    timestamp: true,
                    logLevels: ['debug', 'verbose', 'warn', 'error'],
                })
            )
            .compile();

        service = module.get<UserService>(UserService);

        Logger.debug(`Env Now: ${process.env.NODE_ENV}`);
        Logger.debug(`Env Now: ${process.env.NODE_ENV}`);
    });

    afterAll(() => {
        module.close();
    });

    // eslint-disable-next-line prettier/prettier

    // ============== Tests ================

    it('should be defined', () => {
        expect(service).toBeDefined();
    });

    it('should create a record in user table', async () => {
        try {
            await service.create();
            const data = await service.findOne();
            // console.log(data);
            Logger.verbose(JSON.stringify(data));
            expect(Object.keys(data)).toContain('firstName');
        } catch (error) {
            fail();
        }
    });
});
