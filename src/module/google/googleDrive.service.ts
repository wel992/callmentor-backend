import { Injectable } from '@nestjs/common';
import { drive_v3, drive, GaxiosPromise } from '@googleapis/drive';
import { GoogleAuth } from 'google-auth-library';
import { join } from 'path';
// import * as streamifier from 'streamifier';
import 'dotenv/config';
import { envConfigObj } from '@/config';
import { ReadStream } from 'fs';

@Injectable()
export class GoogleDriveService {
    drive: drive_v3.Drive;
    rootFolderId: string;

    constructor() {
        const KEYFILEPATH = join(
            __dirname,
            '..',
            '..',
            '..',
            'googleServiceAccountKey.json'
        );
        const SCOPES = ['https://www.googleapis.com/auth/drive'];

        const auth = new GoogleAuth({
            keyFile: KEYFILEPATH,
            scopes: SCOPES,
        });
        const driveService = drive({ version: 'v3', auth });
        this.drive = driveService;
        this.rootFolderId = envConfigObj().google.rootFolderId;
    }

    public async uploadSingleFile(
        name: string,
        fileReadStream: ReadStream,
        mimeType: string,
        parent?: string
    ): GaxiosPromise<drive_v3.Schema$File> {
        const folderId = parent || this.rootFolderId;
        return await this.drive.files.create({
            requestBody: {
                name: name,
                parents: [folderId],
            },
            media: {
                mimeType: mimeType,
                body: fileReadStream,
            },
            fields: 'id,name',
        });
    }

    public async createFolder(
        name: string,
        parent?: string
    ): GaxiosPromise<drive_v3.Schema$File> {
        const parentFolderId = parent || this.rootFolderId;
        return await this.drive.files.create({
            requestBody: {
                name: name,
                parents: [parentFolderId],
                mimeType: 'application/vnd.google-apps.folder',
            },
            fields: 'id,name',
        });
    }
}
