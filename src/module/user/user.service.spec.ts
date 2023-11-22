import { TestingModule } from '@nestjs/testing';
import { UserService } from './user.service';
import { fail } from 'assert';
import { Logger } from '@nestjs/common';
import { createTestConfigModule } from '@/util/test_module';
import { TypeOrmModule } from '@nestjs/typeorm';
import { User } from '@/entity/user.entity';

/**
 * TODO: How to test a service which could be a pure function
 */
describe('UserService', () => {
    let service: UserService;
    let module: TestingModule;

    beforeAll(async () => {
        module = await createTestConfigModule(
            'Test UserService',
            {
                imports: [TypeOrmModule.forFeature([User])],
                providers: [UserService],
            },
            true
        );
        service = module.get<UserService>(UserService);
    });

    afterAll(() => {
        module && module.close();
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
            Logger.debug(JSON.stringify(data));
            expect(Object.keys(data)).toContain('firstName');
        } catch (error) {
            fail(error);
        }
    });
});
