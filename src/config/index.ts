import { JwtModuleOptions } from '@nestjs/jwt';
import { TypeOrmModuleOptions } from '@nestjs/typeorm';

/**
 * Development Environment Configuration
 * @returns configuration for development environment
 */
const devConfig = (): Configurations => ({
    mysql: [
        {
            type: 'mysql',
            host: process.env.host || 'localhost',
            port: parseInt(process.env.port, 10) || 3306,
            username: 'lalala',
            password: '123',
            database: 'Lalala',
            // entities: [userEntity],
            synchronize: true,
            logging: true,
            autoLoadEntities: true,
        },
    ],

    jwt: {
        secret: 'string',
        global: true,
        signOptions: {
            expiresIn: '7d',
        },
    },
});

/**
 * Production Environment Configuration
 * @returns configuration for Production environment
 */
const prodConfig = (): Configurations => ({});

/**
 * Test Environment Configuration
 * @returns configuration for Test environment
 */
const testConfig = (): Configurations => ({});

/**
 * Type of Configuration Object
 */
export interface Configurations {
    /**
     * It probably has multiple mysql database source,
     * so here it should be an array contain many pieces of configuration object
     */
    mysql?: TypeOrmModuleOptions[];
    jwt?: JwtModuleOptions;
}

/**
 * Select an ENV based on "process.env.NODE_ENV",
 * and return a correct configuration object corresponding to "process.env.NODE_ENV"
 */
const configObjMap: Record<string, () => Configurations> = {
    development: devConfig,
    production: prodConfig,
    test: testConfig,
};
export const envConfigObj = configObjMap[process.env.NODE_ENV];

/**
 * Export an NODE_ENV name
 */
export const envStatus = process.env.NODE_ENV;

/**
 * Export ENV Assertions
 */
export const IS_DEV = process.env.NODE_ENV === 'development';
export const IS_PROD = process.env.NODE_ENV === 'production';
export const IS_TEST = process.env.NODE_ENV === 'test';
