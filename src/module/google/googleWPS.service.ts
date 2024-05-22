import { Injectable, UnauthorizedException } from '@nestjs/common';
import { drive_v3, drive, GaxiosPromise } from '@googleapis/drive';
import { docs, docs_v1 } from '@googleapis/docs';
import { slides, slides_v1 } from '@googleapis/slides';
import { sheets, sheets_v4 } from '@googleapis/sheets';
import { GoogleAuth } from 'google-auth-library';
import { join } from 'path';
// import * as streamifier from 'streamifier';
import 'dotenv/config';
import { envConfigObj } from '@/config';
import { ReadStream } from 'fs';
import { GoogleDriveService } from './googleDrive.service';

/**
 * CURRENTLY NOT IN USE.
 * Service to manipulate Google Docs, Sheets and Slides. 
 * 
 */
@Injectable()
export class GoogleWPSService {
    drive: drive_v3.Drive;
    docs: docs_v1.Docs;
    sheets: sheets_v4.Sheets;
    slides: slides_v1.Slides;
    rootFolderId: string;

    constructor(
        private readonly googleDriveService: GoogleDriveService
    ) {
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
        const docsService = docs({ version: 'v1', auth });
        this.docs = docsService;
        const sheetsService = sheets({ version: 'v4', auth });
        this.sheets = sheetsService;
        const slidesService = slides({ version: 'v1', auth });
        this.slides = slidesService;
        this.rootFolderId = googleConfig.rootFolderId;
        
    }

    public async createCommentDoc(folderId: string, comment: string){
        const newDoc = await this.googleDriveService.createFile("comment", "docs" , folderId);
        this.docs.documents.batchUpdate({
            documentId: newDoc.data.id,
            requestBody:{
                requests:[{
                    insertText:{
                        text: comment,
                        location:{
                            index: 1
                        }
                    }
                }]
            }
        })
    }
}
