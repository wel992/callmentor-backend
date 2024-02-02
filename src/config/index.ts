import { JwtModuleOptions } from '@nestjs/jwt';
import { TypeOrmModuleOptions } from '@nestjs/typeorm';
import { config } from 'dotenv';
import * as path from 'path';
import { MailerOptions } from '@nestjs-modules/mailer';
import { AzureStorageOptions } from '@nestjs/azure-storage';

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
    databases: [
        {
            type: 'mssql',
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
        server_account_id: process.env.ZOOM_SS_ACCOUNT_ID,
        server_client_id: process.env.ZOOM_SS_CLIENT_ID,
        server_client_secret: process.env.ZOOM_SS_CLIENT_SECRET,
        client_client_id: process.env.ZOOM_CL_CLIENT_ID,
        client_client_secret: process.env.ZOOM_CL_CLIENT_SECRET,
    },
    google: {
        rootFolderId: process.env.GOOGLE_DRIVE_PARENT_FOLDER_ID,
        clientEmail: process.env.GOOGLE_CLIENT_EMAIL,
        privateKey: process.env.GOOGLE_PRIVATE_KEY,
    },
    azureStorage: {
        accountName: process.env.AZURE_STORAGE_ACCOUNT,
        sasKey: process.env.AZURE_STORAGE_SAS_KEY,
        containerName: process.env.AZURE_STORAGE_CONTAINER_NAME,
    },
});

/**
 * Type of Configuration Object
 */
export interface Configurations {
    /**
     * It probably has multiple database source,
     * so here it should be an array contain many pieces of configuration object
     */
    databases?: TypeOrmModuleOptions[];
    jwt?: JwtModuleOptions;
    email?: MailerOptions;
    general?: GeneralOptions;
    zoom?: ZoomOptions;
    google?: GoogleOptions;
    azureStorage?: AzureStorageOptions;
}

export interface GeneralOptions {
    host?: string;
}

export interface ZoomOptions {
    server_account_id?: string;
    server_client_id?: string;
    server_client_secret?: string;
    client_client_id?: string;
    client_client_secret?: string;
}

export interface GoogleOptions {
    rootFolderId?: string;
    clientEmail?: string;
    privateKey?: string;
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
