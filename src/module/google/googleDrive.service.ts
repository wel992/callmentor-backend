import { BadRequestException, Injectable, InternalServerErrorException, UnauthorizedException } from '@nestjs/common';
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

    /**
     * Use to create a sub folder in the specified parent folder or root folder.
     * @param name
     * @param parent
     * @returns
     */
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

    /**
     * Use to create a blank Google Docs/Sheets/Slides file in the specified parent folder or root folder.
     * @param name
     * @param folderId
     * @param type 'docs', 'sheets' or 'slides'
     * @returns
     */
    public async createFile(
        name: string,
        type: string,
        folderId?: string
    ): GaxiosPromise<drive_v3.Schema$File> {
        const parentFolderId = folderId || this.rootFolderId;

        var mimeType = "";

        switch (type) {
            case 'docs':
                mimeType = 'application/vnd.google-apps.document';
                break;
            case 'sheets':
                mimeType = 'application/vnd.google-apps.spreadsheet';
                break;
            case 'slides':
                mimeType = 'application/vnd.google-apps.presentation';
                break;
            default:
                throw new BadRequestException("Invalid file type.");
        }

        //Check if there is a file with same type and same name
        const existingFiles = await this.listFiles(folderId);
        existingFiles.forEach(file => {
            if(file.mimeType == mimeType && file.name == name){
                throw new BadRequestException("There is an existing file with the same name and type under this folder or in the bin.");
            }
        });

        return await this.drive.files.create({
            requestBody: {
                name: name,
                parents: [parentFolderId],
                mimeType: mimeType,
            },
            fields: 'id,name',
        });
    }

    /**
     * Rename a file identified by fieldId to newName
     * @param fileId
     * @param newName
     * @returns
     */
    public async renameFile(
        fileId: string,
        newName: string
    ): GaxiosPromise<drive_v3.Schema$File> {

         //Check if there is a file with same type and same new name
         const result = await this.drive.files.get({
            fileId: fileId,
            fields: 'name, mimeType, parents',
        });
        const parentFolderId = result.data.parents[0];
         const existingFiles = await this.listFiles(parentFolderId);
         existingFiles.forEach(file => {
             if(file.mimeType == result.data.mimeType && file.name == newName){
                 throw new BadRequestException("There is an existing file with the same name and type under this folder or in the bin.");
             }
         });

        return await this.drive.files.update({
            requestBody: {
                name: newName,
            },
            fileId,
        });
    }

    /**
     * Download a file and return the byte array content.
     * If the file is a Google Docs, download it as docx;
     * If the file is a Google Sheets, download it as xlsx;
     * If the file is a Google Slides, download it as pptx;
     * Else, download it as is.
     * @param fileId
     * @param newName
     * @returns
     */
    public async downloadFile(fileId: string): Promise<any> {
        const result = await this.drive.files.get({
            fileId: fileId,
            fields: 'exportLinks, name, mimeType, parents, webContentLink',
        });
        //console.log(result.data)
        let exportMimeType = '';
        switch (result.data.mimeType) {
            case 'application/vnd.google-apps.document':
                exportMimeType =
                    'application/vnd.openxmlformats-officedocument.wordprocessingml.document';
                return result.data.exportLinks[exportMimeType];
            case 'application/vnd.google-apps.spreadsheet':
                exportMimeType =
                    'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet';
                return result.data.exportLinks[exportMimeType];
            case 'application/vnd.google-apps.presentation':
                exportMimeType =
                    'application/vnd.openxmlformats-officedocument.presentationml.presentation';
                return result.data.exportLinks[exportMimeType];
            default:
                return result.data.webContentLink;
        }
    }

    /**
     * Soft delete the file by moving it to the bin folder within the same folder.
     * @param fileId
     * @returns
     */
    public async moveFileToBin(fileId: string): GaxiosPromise<drive_v3.Schema$File> {
        const result = await this.drive.files.get({
            fileId: fileId,
            fields: 'parents',
        });
        const parentFolderId = result.data.parents[0];
        const children = await this.listFiles(parentFolderId);
        let binFolderId = '';
        children.forEach(fileOrFolder => {
            if (
                fileOrFolder.name == 'bin' &&
                fileOrFolder.mimeType == 'application/vnd.google-apps.folder'
            ) {
                binFolderId = fileOrFolder.id;
                return;
            }
        });
        if (binFolderId == '') {
            throw new InternalServerErrorException("This file does not have a bin folder associated.");
        }
        // const file = result.data;
        // file.parents = [binFolderId].concat(file.parents)
        return await this.drive.files.update({
            fileId: fileId,
            addParents: binFolderId,
        });
    }

    /**
     * Restore the target file from the bin folder, to it's parent folder.
     * The file must be within the bin folder, otherwise the badrequest exception will be thrown.
     * @param fileId
     * @returns
     */
    public async restoreFileFromBin(fileId: string): GaxiosPromise<drive_v3.Schema$File> {
        const result = await this.drive.files.get({
            fileId: fileId,
            fields: 'parents',
        });
        const binFolderId = result.data.parents[0]; //Should remove the bin folder id from the parents chain.

        const binFolderResult = await this.drive.files.get({
            fileId: binFolderId,
            fields: 'name, mimeType, parents',
        });
        //The parent folder is not the bin folder ???
        if (
            binFolderResult.data.name != 'bin' ||
            binFolderResult.data.mimeType != 'application/vnd.google-apps.folder'
        ) {
            throw new BadRequestException("The file is not inside the bin.");
        }

        const targetFolderId = binFolderResult.data.parents[0];
        return await this.drive.files.update({
            fileId: fileId,
            removeParents: binFolderId,
            addParents: targetFolderId,
        });
    }

    /**
     * Delete the file from bin. The file must be within the bin folder, otherwise the badrequest exception will be thrown
     * @param fileId
     * @returns
     */
    public async deleteFileFromBin(fileId: string): GaxiosPromise<void> {
        const result = await this.drive.files.get({
            fileId: fileId,
            fields: 'parents',
        });
        const binFolderId = result.data.parents[0]; //Should remove the bin folder id from the parents chain.

        const binFolderResult = await this.drive.files.get({
            fileId: binFolderId,
            fields: 'name, mimeType',
        });
        //The parent folder is not the bin folder ???
        if (
            binFolderResult.data.name != 'bin' ||
            binFolderResult.data.mimeType != 'application/vnd.google-apps.folder'
        ) {
            throw new BadRequestException("The file is not inside the bin.");
        }

        return await this.drive.files.delete({
            fileId: fileId,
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

    public async listFiles(folderId, showBin = true): Promise<drive_v3.Schema$File[]> {
        const result = await this.drive.files.list({
            q: `'${folderId}' in parents and trashed = false`,
        });
        let files = result.data.files as any[];

        if (!showBin) {
            files = files.filter(
                f =>
                    f.name !== 'bin' ||
                    f.mimeType !== 'application/vnd.google-apps.folder'
            );
        }
        for (const file of files) {
            if (file.mimeType == 'application/vnd.google-apps.folder') {
                file.children = await this.listFiles(file.id, showBin);
            }
        }
        return files;
    }

    public async listFilesInBin(folderId): Promise<drive_v3.Schema$File[]> {
        const files = await this.listFiles(folderId);
        const result = [];
        for (const file of files) {
            this.listFilesInBinRecur(file, result);
        }
        return result;
    }

    private listFilesInBinRecur(file: any, result: any[]) {
        if (file.name == 'bin' && file.mimeType == 'application/vnd.google-apps.folder') {
            result.push(...file.children);
        } else if (file.mimeType == 'application/vnd.google-apps.folder') {
            file.children.forEach(child => {
                this.listFilesInBinRecur(child, result);
            });
        }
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
