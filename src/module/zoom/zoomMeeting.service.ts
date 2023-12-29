import { Injectable, InternalServerErrorException } from '@nestjs/common';
import { envConfigObj } from '@/config';
import axios from 'axios';

@Injectable()
export class ZoomMeetingService {
    auth_token_url = 'https://zoom.us/oauth/token';
    api_base_url = 'https://api.zoom.us/v2';

    constructor() {}

    async createMeeting(meetingInfo) {
        const config = envConfigObj().zoom;
        const authResponse = await axios.post(
            `${this.auth_token_url}?grant_type=account_credentials&account_id=${config.account_id}`,
            {},
            {
                auth: {
                    username: config.client_id,
                    password: config.client_secret,
                },
            }
        );

        if (authResponse.status !== 200) {
            throw new InternalServerErrorException('Unable to get zoom access token');
        }

        const access_token = authResponse.data.access_token;

        const headers = {
            Authorization: `Bearer ${access_token}`,
            'Content-Type': 'application/json',
        };

        const meetingResponse = await axios.post(
            `${this.api_base_url}/users/me/meetings`,
            meetingInfo,
            { headers }
        );

        if (meetingResponse.status !== 201) {
            throw new InternalServerErrorException(
                'Unable to generate zoom meeting link'
            );
        }

        return meetingResponse.data;
    }
}
