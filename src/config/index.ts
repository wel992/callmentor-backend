import { JwtModuleOptions } from '@nestjs/jwt';
import { TypeOrmModuleOptions } from '@nestjs/typeorm';
import { config } from 'dotenv';
import * as path from 'path';
import { LogLevel, LoggerOptions } from 'typeorm';
import { MailerOptions } from '@nestjs-modules/mailer';

config({
    path: path.resolve(
        `.env${process.env.CURRENT_ENV ? `.${process.env.CURRENT_ENV}` : ''}`
    ),
});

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
            username: process.env.DATABASE_USER || 'root',
            password: process.env.DATABASE_PASSWORD || '123',
            database: process.env.DATABASE_NAME || 'call_mentor',
            synchronize: process.env.DATABASE_SYNCHRONIZE === 'true',
            dropSchema: process.env.DATABASE_DROP_SCHEMA === 'true',
            entities: [__dirname + '/../entity/*.entity{.ts,.js}'],
            migrations: [__dirname + '/../migrations/**/*{.ts,.js}'],
            migrationsTableName: 'custom_migration_table',
            autoLoadEntities: true,
            poolSize: 10,
            logging: ((): LoggerOptions => {
                const database_logging = process.env.DATABASE_LOGGING ?? 'log';
                if (database_logging === 'all') return 'all';
                if (['true', 'false'].includes(database_logging))
                    return database_logging === 'true';

                return database_logging.split(',').map(val => val.trim()) as LogLevel[];
            })(),
        },
    ],
    jwt: {
        secret: process.env.JWT_SECRET || 'call_mentor_123456',
        global: true,
        signOptions: {
            expiresIn: '7d',
        },
    },
    email: {
        transport: {
            host: process.env.EMAIL_HOST,
            port: 465,
            secure: true,
            auth: {
                user: process.env.EMAIL,
                pass: process.env.EMAIL_PASSWORD,
            },
        },
    },
    general: {
        host: process.env.HOST || 'http://localhost:3000',
    },
    zoom: {
        account_id: process.env.ZOOM_ACCOUNT_ID,
        client_id: process.env.ZOOM_CLIENT_ID,
        client_secret: process.env.ZOOM_CLIENT_SECRET,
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
    email?: MailerOptions;
    general?: GeneralOptions;
    zoom?: ZoomOptions;
}

export interface GeneralOptions {
    host?: string;
}

export interface ZoomOptions {
    account_id?: string;
    client_id?: string;
    client_secret?: string;
}

/**
 * Export an CURRENT_ENV name
 */
export const envStatus = process.env.CURRENT_ENV;

/**
 * Export ENV Assertions
 */
export const IS_DEV = process.env.CURRENT_ENV === 'development';
export const IS_PROD = process.env.CURRENT_ENV === 'production';
export const IS_TEST = process.env.CURRENT_ENV === 'test';
