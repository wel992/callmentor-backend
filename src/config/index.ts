import { JwtModuleOptions } from '@nestjs/jwt';
import { TypeOrmModuleOptions } from '@nestjs/typeorm';
import 'dotenv/config';

/**
 * Environment Configuration
 * @returns configuration for environment
 */
export const envConfigObj = (): Configurations => ({
    mysql: [
        {
            type: 'mysql',
            host: process.env.DATABASE_HOST || 'localhost',
            port: parseInt(process.env.DATABASE_PORT, 10) || 3306,
            username: process.env.DATABASE_USER,
            password: process.env.DATABASE_PASSWORD,
            database: process.env.DATABASE_NAME,
            entities: [__dirname + '/../entity/*.entity{.ts,.js}'],
            synchronize: false,
            migrations: [__dirname + '/../migrations/**/*{.ts,.js}'],
            migrationsTableName: 'custom_migration_table',
            logging: true,
            autoLoadEntities: true,
        },
    ],

    jwt: {
        secret: process.env.JWT_SECRET,
        global: true,
        signOptions: {
            expiresIn: '7d',
        },
    },
});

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
 * Export an NODE_ENV name
 */
export const envStatus = process.env.NODE_ENV;

/**
 * Export ENV Assertions
 */
export const IS_DEV = process.env.NODE_ENV === 'development';
export const IS_PROD = process.env.NODE_ENV === 'production';
export const IS_TEST = process.env.NODE_ENV === 'test';
