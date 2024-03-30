import { Injectable, UnauthorizedException } from '@nestjs/common';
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
        const googleConfig = envConfigObj().google;

        const SCOPES = ['https://www.googleapis.com/auth/drive'];

        const auth = new GoogleAuth({
            scopes: SCOPES,
            credentials: {
                client_email: googleConfig.clientEmail,
                private_key: googleConfig.privateKey,
            },
        });
        const driveService = drive({ version: 'v3', auth });
        this.drive = driveService;
        this.rootFolderId = googleConfig.rootFolderId;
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
                copyRequiresWriterPermission: true,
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

    public async addPermission(
        fileId,
        role,
        emailAddress
    ): GaxiosPromise<drive_v3.Schema$Permission> {
        return await this.drive.permissions.create({
            requestBody: {
                role,
                emailAddress,
                type: 'user',
            },
            fileId,
        });
    }

    public async addGlobalAccess(fileId): GaxiosPromise<drive_v3.Schema$Permission> {
        return await this.drive.permissions.create({
            requestBody: {
                role: 'writer',
                type: 'anyone',
            },
            fileId: fileId,
        });
    }

    public async removeGlobalAccess(fileId) {
        //Need to first get the permission id that allow global access
        try {
            const permissionList = await this.drive.permissions.list({
                fileId: fileId,
            });
            let permissionId: string;
            permissionList.data.permissions.forEach(permissionObj => {
                if (permissionObj.type == 'anyone') {
                    permissionId = permissionObj.id;
                }
            });
            await this.drive.permissions.delete({
                fileId: fileId,
                permissionId: permissionId,
            });
        } catch {
            return;
        }
    }

    public async listFiles(folderId) {
        const result = await this.drive.files.list({
            q: `'${folderId}' in parents and trashed = false`,
        });
        const files = result.data.files as any[];
        for (const file of files) {
            if (file.mimeType == 'application/vnd.google-apps.folder') {
                file.children = await this.listFiles(file.id);
            }
        }
        return files;
    }

    /**
     * Used in Google Drive. Check if the folder identified with childId is indeed the subfolder of the folder identified with parentId
     * @param parentId
     * @param childId
     * @returns
     */
    public async ifIsChildren(parentId: string, childId: string): Promise<boolean> {
        const result = await this.drive.files.get({
            fileId: childId,
            fields: 'parents',
        });
        if (!result) {
            return false;
        }
        if (result.data.parents.includes(parentId)) {
            return true;
        } else {
            return false;
        }
    }
}
