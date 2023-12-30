import { Mentor } from '@/entity/mentor.entity';
import { PaginateArgs } from '../../../base/dto/pagination.dto';

export class CURDArgDTO extends PaginateArgs {
    ids: number[];
}

export class MentorRetDTO {
    static convertMentorEntityToReturnDTO(mentor: Mentor): MentorRetDTO {
        const {
            id,
            jobTitle,
            linkedinUrl,
            entryDate,
            user,
            field,
            company,
            location,
            service,
        } = mentor;

        // Set default value for avoiding error when an 'undefined' or 'null' value is deconstructed, and return correct values with no error or exceptions
        // user,field and company could be null, location could be empty array, entryDate could be null
        const safeLinkedinUrl = linkedinUrl ?? '';
        const { firstName = '', lastName = '', avatar } = user ?? {};
        const { location: avatarSrc = '' } = avatar ?? {};

        const { name: jobTitleName = '' } = jobTitle ?? {};
        const { name: fieldName = '' } = field ?? {};
        const { name: companyName = '' } = company ?? {};
        const { city: locationName = '' } = location ?? {};
        let services = service?.map(s => s.serviceType.name) ?? [];
        services = [...new Set(services)];

        return {
            id,
            firstName,
            lastName,
            jobTitle: jobTitleName,
            industry: fieldName,
            company: companyName,
            location: locationName,
            entryDate: entryDate?.getTime(),
            linkedinUrl: safeLinkedinUrl,
            avatarSrc,
            services,
        };
    }

    id?: number;
    firstName?: string;
    lastName?: string;
    jobTitle?: string;
    industry?: string;
    company?: string;
    location?: string;
    entryDate?: number;
    linkedinUrl?: string;
    avatarSrc?: string;
    services?: string[];
}

export interface MentorSaveDTO {
    id: number;
    userId: number;
    firstName: string;
    lastName: string;
    avatarId?: number;
    jobTitleId?: number;
    fieldId?: number;
    companyId?: number;
    locationId?: number;
    entryDate?: Date;
    linkedinUrl?: string;
}
