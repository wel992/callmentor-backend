import { Injectable, InternalServerErrorException } from '@nestjs/common';
import { envConfigObj } from '@/config';
import axios from 'axios';
import { KJUR } from 'jsrsasign';
import { ZoomMeeting } from '@/entity/zoomMeeting.entity';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';

@Injectable()
export class ZoomMeetingService {
    auth_token_url = 'https://zoom.us/oauth/token';
    api_base_url = 'https://api.zoom.us/v2';
    config = envConfigObj().zoom;

    constructor(
        @InjectRepository(ZoomMeeting)
        private readonly zoomMeetingRepo: Repository<ZoomMeeting>
    ) {}

    async createMeeting(meetingInfo) {
        const meetingResponse = await this.zoomPost('/users/me/meetings', meetingInfo);

        if (meetingResponse.status !== 201) {
            throw new InternalServerErrorException(
                'Unable to generate zoom meeting link'
            );
        }

        let zoomMeeting = new ZoomMeeting();
        zoomMeeting.meetingNumber = meetingResponse.data.id.toString();
        zoomMeeting.password = meetingResponse.data.password;

        zoomMeeting = await this.zoomMeetingRepo.save(zoomMeeting);

        return zoomMeeting;
    }

    async updateMeetingTime(zoomMeetingToUpdate: ZoomMeeting, newMeetingInfo) {
        const meetingId = zoomMeetingToUpdate.meetingNumber;

        const updateResponse = await this.zoomPatch(
            `/meetings/${meetingId}`,
            newMeetingInfo
        );

        if (updateResponse.status !== 204) {
            throw new InternalServerErrorException('Unable to update zoom meeting time');
        }

        await this.zoomMeetingRepo.save(zoomMeetingToUpdate);

        return zoomMeetingToUpdate;
    }

    getSignature(meetingNumber, role) {
        const iat = Math.round(new Date().getTime() / 1000) - 30;
        const exp = iat + 60 * 60 * 2;

        const oHeader = { alg: 'HS256', typ: 'JWT' };

        const oPayload = {
            sdkKey: this.config.client_client_id,
            mn: meetingNumber,
            role: role,
            iat: iat,
            exp: exp,
            appKey: this.config.client_client_id,
            tokenExp: exp,
        };

        const sHeader = JSON.stringify(oHeader);
        const sPayload = JSON.stringify(oPayload);
        return KJUR.jws.JWS.sign(
            'HS256',
            sHeader,
            sPayload,
            this.config.client_client_secret
        );
    }

    async getZakToken() {
        const tokenResponse = await this.zoomGet('/users/me/token?type=zak');
        if (tokenResponse.status !== 200) {
            throw new InternalServerErrorException('Unable to get ZAK Token');
        }
        return tokenResponse.data.token;
    }

    private async authZoom() {
        const authResponse = await axios.post(
            `${this.auth_token_url}?grant_type=account_credentials&account_id=${this.config.server_account_id}`,
            {},
            {
                auth: {
                    username: this.config.server_client_id,
                    password: this.config.server_client_secret,
                },
            }
        );

        if (authResponse.status !== 200) {
            throw new InternalServerErrorException('Unable to get zoom access token');
        }

        return authResponse;
    }

    private async zoomPost(endpoint, body) {
        const authResponse = await this.authZoom();

        const access_token = authResponse.data.access_token;

        const headers = {
            Authorization: `Bearer ${access_token}`,
            'Content-Type': 'application/json',
        };

        return await axios
            .post(`${this.api_base_url}${endpoint}`, body, { headers })
            .catch(e => {
                console.log(e);
                return e;
            });
    }

    private async zoomPatch(endpoint, body) {
        const authResponse = await this.authZoom();

        const access_token = authResponse.data.access_token;

        const headers = {
            Authorization: `Bearer ${access_token}`,
            'Content-Type': 'application/json',
        };

        return await axios
            .patch(`${this.api_base_url}${endpoint}`, body, { headers })
            .catch(e => {
                console.log(e);
                return e;
            });
    }

    private async zoomGet(endpoint) {
        const authResponse = await this.authZoom();

        const access_token = authResponse.data.access_token;

        const headers = {
            Authorization: `Bearer ${access_token}`,
            'Content-Type': 'application/json',
        };

        return await axios
            .get(`${this.api_base_url}${endpoint}`, { headers })
            .catch(e => {
                console.log(e);
                return e;
            });
    }
}
