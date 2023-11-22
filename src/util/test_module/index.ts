import { TypeOrmModule } from '@nestjs/typeorm';
import { envConfigObj, envStatus } from '@/config/index';
import { ConsoleLogger, ModuleMetadata, Logger } from '@nestjs/common';
import { Test } from '@nestjs/testing';

export const createTestConfigModule = async (
    testName: string,
    extraMetadata: ModuleMetadata = {},
    useDatabase: boolean = false
) => {
    const { mysql } = envConfigObj();

    const extraMetadataImports = extraMetadata.imports ?? [];
    const extraMetadataProviders = extraMetadata.providers ?? [];
    const extraMetadataControllers = extraMetadata.controllers ?? [];
    const extraMetadataExports = extraMetadata.exports ?? [];

    const databasesImported = useDatabase
        ? mysql.map(config => TypeOrmModule.forRoot(config))
        : [];

    const moduleBuilder = Test.createTestingModule({
        imports: [...databasesImported, ...extraMetadataImports],
        providers: [...extraMetadataProviders],
        controllers: [...extraMetadataControllers],
        exports: [...extraMetadataExports],
    });
    moduleBuilder.setLogger(
        new ConsoleLogger(testName, {
            timestamp: true,
            logLevels: ['debug', 'verbose', 'warn', 'error'],
        })
    );

    const testingModule = await moduleBuilder.compile();
    Logger.debug(`Env Now: ${envStatus}`);

    return testingModule;
};
