import { CurrentUserType } from '@/decorators/currentUserType';
import { Company } from '@/entity/company.entity';
import { Degree } from '@/entity/degree.entity';
import { Education } from '@/entity/education.entity';
import { Experience } from '@/entity/experience.entity';
import { Expertise } from '@/entity/expertise.entity';
import { Field } from '@/entity/field.entity';
import { File } from '@/entity/file.entity';
import { JobTitle } from '@/entity/job-title.entity';
import { JobType } from '@/entity/job-type.entity';
import { Language } from '@/entity/language.entity';
import { Location } from '@/entity/location.entity';
import { Major } from '@/entity/major.entity';
import { Meeting } from '@/entity/meeting.entity';
import { Mentee } from '@/entity/mentee.entity';
import { Mentor } from '@/entity/mentor.entity';
import { MentorReview } from '@/entity/mentorReview.entity';
import { MentorStatus } from '@/entity/mentorStatus.entity';
import { Notification } from '@/entity/notification.entity';
import { Order } from '@/entity/order.entity';
import { ProofOfEmploymentType } from '@/entity/proofOfEmploymentType.entity';
import { Report } from '@/entity/report.entity';
import { School } from '@/entity/school.entity';
import { ServiceType } from '@/entity/service-type.entity';
import { Service } from '@/entity/service.entity';
import Timeslot from '@/entity/timeslot.entity';
import { User } from '@/entity/user.entity';
import { UserRole } from '@/entity/userRole.entity';
import { FilterOperator, FilterSuffix } from 'nestjs-paginate';
import { DayofWeek } from '@/entity/dayofweek.entity';
import { Availability } from '@/entity/availability.entity';
import { Resume } from '@/entity/resume.entity';

export const entityConfigs = {
    User: {
        class: User,
        paginateConfig: {
            relations: ['userRoles', 'avatar'],
            sortableColumns: ['id', 'email', 'firstName', 'lastName'],
            defaultSortBy: [['id', 'DESC']],
            searchableColumns: ['email', 'firstName', 'lastName'],
            filterableColumns: {
                id: [FilterOperator.IN],
            },
        },
        reportableColumns: ['avatarId', 'email', 'firstName', 'lastName', 'userRoles'],
        noneditableColumns: [
            'id',
            'passwordHashed',
            'isSuperadmin',
            'createdAt',
            'updatedAt',
            'deletedAt',
        ],
        self: {
            field: 'id',
            currentUserValue: 'id',
        },
    },
    Mentee: {
        class: Mentee,
        paginateConfig: {
            relations: [
                'user',
                'user.avatar',
                'school',
                'degree',
                'field',
                'resumes',
                'major',
            ],
            sortableColumns: ['id'],
            defaultSortBy: [['id', 'DESC']],
            searchableColumns: [
                'user.email',
                'user.firstName',
                'user.lastName',
                'school.name',
                'degree.name',
                'field.name',
            ],
            filterableColumns: {
                id: [FilterOperator.IN],
                userId: [FilterOperator.EQ],
            },
        },
        reportableColumns: ['userId'],
        noneditableColumns: ['id', 'createdAt', 'updatedAt', 'deletedAt'],
        self: {
            field: 'userId',
            currentUserValue: 'id',
        },
    },
    MentorReview: {
        class: MentorReview,
        paginateConfig: {
            relations: [
                'mentor',
                'mentor.user',
                'mentor.user.avatar',
                'jobOffer',
                'mentor.field',
                'mentor.expertise',
                'mentor.language',
            ],
            sortableColumns: ['id'],
            defaultSortBy: [['id', 'DESC']],
            searchableColumns: [
                'mentor.user.email',
                'mentor.user.firstName',
                'mentor.user.lastName',
            ],
            filterableColumns: {
                id: [FilterOperator.IN],
            },
        },
        reportableColumns: ['id', 'mentorId'],
        noneditableColumns: ['id', 'createdAt', 'updatedAt', 'deletedAt'],
        self: {
            field: 'mentorId',
            currentUserValue: 'mentorId',
        },
    },
    Mentor: {
        class: Mentor,
        paginateConfig: {
            relations: [
                'user',
                'user.avatar',
                'field',
                'location',
                'expertise',
                'language',
            ],
            sortableColumns: ['id', 'user.email', 'user.firstName', 'user.lastName'],
            defaultSortBy: [['id', 'DESC']],
            searchableColumns: [
                'user.email',
                'user.firstName',
                'user.lastName',
                'jobTitle',
                'field.name',
                'expertise.name',
                'company',
                'location.city',
            ],
            select: [
                'id',
                'user.id',
                'user.firstName',
                'user.lastName',
                'user.avatarId',
                'jobTitle',
                'company',
                'location.id',
                'location.city',
                'expertise.id',
                'expertise.name',
                'ifProvideReferral',
            ],
            filterableColumns: {
                id: [FilterOperator.IN],
                userId: [FilterOperator.EQ],
                locationId: [FilterOperator.IN],
                company: [FilterOperator.IN],
                jobTitle: [FilterOperator.IN],
                'expertise.id': [FilterOperator.IN],
                fieldId: [FilterOperator.IN],
            },
        },
        reportableColumns: ['userId'],
        noneditableColumns: [
            'id',
            'service',
            'timeslot',
            'createdAt',
            'updatedAt',
            'deletedAt',
        ],
        self: {
            field: 'userId',
            currentUserValue: 'id',
        },
    },
    UserRole: {
        class: UserRole,
        paginateConfig: {
            sortableColumns: ['id', 'name'],
            defaultSortBy: [['id', 'ASC']],
            searchableColumns: ['name'],
            filterableColumns: {
                id: [FilterOperator.IN],
            },
        },
        reportableColumns: ['name'],
        noneditableColumns: ['id', 'createdAt', 'updatedAt', 'deletedAt'],
    },
    File: {
        class: File,
        paginateConfig: {
            relations: ['createdBy'],
            sortableColumns: ['id', 'name'],
            defaultSortBy: [['id', 'ASC']],
            searchableColumns: ['name'],
            filterableColumns: {
                id: [FilterOperator.IN],
            },
        },
        reportableColumns: ['name', 'location', 'size'],
        noneditableColumns: ['id', 'createdAt', 'updatedAt', 'deletedAt'],
        self: {
            field: 'createdById',
            currentUserValue: 'id',
        },
    },
    Company: {
        class: Company,
        paginateConfig: {
            sortableColumns: ['id', 'name'],
            defaultSortBy: [['name', 'ASC']],
            searchableColumns: ['name'],
            filterableColumns: {
                id: [FilterOperator.IN],
            },
        },
        reportableColumns: ['name'],
        noneditableColumns: ['id', 'createdAt', 'updatedAt', 'deletedAt'],
    },
    Field: {
        class: Field,
        paginateConfig: {
            sortableColumns: ['id', 'name'],
            defaultSortBy: [['name', 'ASC']],
            searchableColumns: ['name'],
            filterableColumns: {
                id: [FilterOperator.IN],
            },
        },
        reportableColumns: ['name'],
        noneditableColumns: ['id', 'createdAt', 'updatedAt', 'deletedAt'],
    },
    JobTitle: {
        class: JobTitle,
        paginateConfig: {
            sortableColumns: ['id', 'name'],
            defaultSortBy: [['id', 'ASC']],
            searchableColumns: ['name'],
            filterableColumns: {
                id: [FilterOperator.IN],
            },
        },
        reportableColumns: ['name'],
        noneditableColumns: ['id', 'createdAt', 'updatedAt', 'deletedAt'],
    },
    Location: {
        class: Location,
        paginateConfig: {
            sortableColumns: ['id', 'city'],
            defaultSortBy: [['city', 'ASC']],
            searchableColumns: ['city'],
            filterableColumns: {
                id: [FilterOperator.IN],
            },
        },
        reportableColumns: ['city'],
        noneditableColumns: ['id', 'createdAt', 'updatedAt', 'deletedAt'],
    },
    ServiceType: {
        class: ServiceType,
        paginateConfig: {
            sortableColumns: ['id', 'name', 'order'],
            defaultSortBy: [['order', 'ASC']],
            searchableColumns: ['name'],
            filterableColumns: {
                id: [FilterOperator.IN],
            },
        },
        reportableColumns: ['name', 'workflowConfig'],
        noneditableColumns: ['id', 'createdAt', 'updatedAt', 'deletedAt'],
    },
    School: {
        class: School,
        paginateConfig: {
            sortableColumns: ['id', 'name'],
            defaultSortBy: [['name', 'ASC']],
            searchableColumns: ['name'],
            filterableColumns: {
                id: [FilterOperator.IN],
            },
        },
        reportableColumns: ['name', 'emailPostfix'],
        noneditableColumns: ['id', 'createdAt', 'updatedAt', 'deletedAt'],
    },
    Degree: {
        class: Degree,
        paginateConfig: {
            sortableColumns: ['id', 'name'],
            defaultSortBy: [['id', 'ASC']],
            searchableColumns: ['name'],
            filterableColumns: {
                id: [FilterOperator.IN],
            },
        },
        reportableColumns: ['name'],
        noneditableColumns: ['id', 'createdAt', 'updatedAt', 'deletedAt'],
    },
    Service: {
        class: Service,
        paginateConfig: {
            relations: ['serviceType', 'files'],
            sortableColumns: ['serviceType.name', 'serviceType.order'],
            defaultSortBy: [['serviceType.order', 'ASC']],
            searchableColumns: ['serviceType.name', 'description', 'price'],
            filterableColumns: {
                id: [FilterOperator.IN],
                mentorId: [FilterOperator.EQ],
                isAvailable: [FilterOperator.EQ],
            },
        },
        reportableColumns: ['serviceType', 'duration', 'price'],
        noneditableColumns: ['id', 'createdAt', 'updatedAt', 'deletedAt'],
        self: {
            field: 'mentorId',
            currentUserValue: 'mentorId',
        },
    },
    Timeslot: {
        class: Timeslot,
        paginateConfig: {
            relations: ['servicesAccepted'],
            sortableColumns: ['start', 'end'],
            defaultSortBy: [['start', 'DESC']],
            searchableColumns: ['start', 'end'],
            filterableColumns: {
                id: [FilterOperator.IN],
                start: [FilterOperator.BTW],
                end: [FilterOperator.BTW],
                'servicesAccepted.id': [FilterOperator.EQ],
                mentorId: [FilterOperator.EQ],
                isAvailable: [FilterOperator.EQ],
            },
            maxLimit: 1500,
        },
        reportableColumns: ['start', 'end'],
        noneditableColumns: ['id', 'createdAt', 'updatedAt', 'deletedAt'],
        self: {
            field: 'mentorId',
            currentUserValue: 'mentorId',
        },
    },
    MentorStatus: {
        class: MentorStatus,
        paginateConfig: {
            sortableColumns: ['id', 'name'],
            defaultSortBy: [['id', 'ASC']],
            searchableColumns: ['name'],
            filterableColumns: {
                id: [FilterOperator.IN],
            },
        },
        reportableColumns: ['name'],
        noneditableColumns: ['id', 'createdAt', 'updatedAt', 'deletedAt'],
    },
    Order: {
        class: Order,
        paginateConfig: {
            relations: [
                'orderStatus',
                'mentor',
                'mentee',
                'service',
                'service.serviceType',
                'mentor.user',
                'mentor.user.avatar',
                'mentor.location',
                'mentee.user',
                'mentee.user.avatar',
                'mentee.school',
                'mentee.degree',
                'meeting',
                'meeting.meetingStatus',
                'report',
            ],
            sortableColumns: ['meeting.start', 'orderStatusId'],
            defaultSortBy: [['meeting.start', 'ASC']],
            searchableColumns: [],
            filterableColumns: {
                id: [FilterOperator.IN],
                mentorId: [FilterOperator.EQ],
                menteeId: [FilterOperator.EQ],
                'orderStatus.name': [FilterOperator.EQ, FilterOperator.IN],
                review: [FilterSuffix.NOT, FilterOperator.NULL],
            },
        },
        reportableColumns: ['meetingStatusId'],
        noneditableColumns: ['id', 'createdAt', 'updatedAt', 'deletedAt'],
        self: {
            field: (currentUser: CurrentUserType) =>
                currentUser.mentorId ? 'mentorId' : 'menteeId',
            currentUserValue: (currentUser: CurrentUserType) =>
                currentUser.mentorId ? 'mentorId' : 'menteeId',
        },
    },
    Meeting: {
        class: Meeting,
        paginateConfig: {
            relations: ['meetingStatus'],
            sortableColumns: ['start'],
            defaultSortBy: [['start', 'ASC']],
            searchableColumns: [],
            filterableColumns: {
                id: [FilterOperator.IN],
                orderId: [FilterOperator.EQ],
                start: [FilterOperator.BTW, FilterOperator.GTE],
                'meetingStatus.name': [FilterOperator.EQ, FilterOperator.IN],
            },
        },
        reportableColumns: ['meetingStatusId'],
        noneditableColumns: ['id', 'createdAt', 'updatedAt', 'deletedAt'],
        relations: ['meetingStatus', 'zoomMeeting', 'order'],
        self: {
            field: (currentUser: CurrentUserType) =>
                currentUser.mentorId ? 'order.mentorId' : 'order.menteeId',
            currentUserValue: (currentUser: CurrentUserType) =>
                currentUser.mentorId ? 'mentorId' : 'menteeId',
        },
    },
    Expertise: {
        class: Expertise,
        paginateConfig: {
            sortableColumns: ['id', 'name'],
            defaultSortBy: [['name', 'ASC']],
            searchableColumns: ['name'],
            filterableColumns: {
                id: [FilterOperator.IN],
            },
        },
        reportableColumns: ['name'],
        noneditableColumns: ['id', 'createdAt', 'updatedAt', 'deletedAt'],
    },
    Language: {
        class: Language,
        paginateConfig: {
            sortableColumns: ['id', 'name'],
            defaultSortBy: [['name', 'ASC']],
            searchableColumns: ['name'],
            filterableColumns: {
                id: [FilterOperator.IN],
            },
        },
        reportableColumns: ['name'],
        noneditableColumns: ['id', 'createdAt', 'updatedAt', 'deletedAt'],
    },
    JobType: {
        class: JobType,
        paginateConfig: {
            sortableColumns: ['id', 'name'],
            defaultSortBy: [['id', 'ASC']],
            searchableColumns: ['name'],
            filterableColumns: {
                id: [FilterOperator.IN],
            },
        },
        reportableColumns: ['name'],
        noneditableColumns: ['id', 'createdAt', 'updatedAt', 'deletedAt'],
    },
    Major: {
        class: Major,
        paginateConfig: {
            sortableColumns: ['id', 'name'],
            defaultSortBy: [['name', 'ASC']],
            searchableColumns: ['name'],
            filterableColumns: {
                id: [FilterOperator.IN],
            },
        },
        reportableColumns: ['name'],
        noneditableColumns: ['id', 'createdAt', 'updatedAt', 'deletedAt'],
    },
    Experience: {
        class: Experience,
        paginateConfig: {
            relations: ['jobType'],
            sortableColumns: ['id', 'startDate'],
            defaultSortBy: [['startDate', 'DESC']],
            searchableColumns: ['description'],
            filterableColumns: {
                id: [FilterOperator.IN],
                userId: [FilterOperator.EQ],
            },
        },
        reportableColumns: ['name'],
        noneditableColumns: ['id', 'createdAt', 'updatedAt', 'deletedAt'],
        self: {
            field: 'userId',
            currentUserValue: 'id',
        },
    },
    Education: {
        class: Education,
        paginateConfig: {
            relations: ['school', 'degree', 'major'],
            sortableColumns: ['id', 'startDate'],
            defaultSortBy: [['startDate', 'DESC']],
            searchableColumns: ['description'],
            filterableColumns: {
                id: [FilterOperator.IN],
                userId: [FilterOperator.EQ],
            },
        },
        reportableColumns: ['name'],
        noneditableColumns: ['id', 'createdAt', 'updatedAt', 'deletedAt'],
        self: {
            field: 'userId',
            currentUserValue: 'id',
        },
    },
    Notification: {
        class: Notification,
        paginateConfig: {
            sortableColumns: ['createdAt'],
            defaultSortBy: [['createdAt', 'DESC']],
            searchableColumns: ['notificationContent'],
            filterableColumns: {
                id: [FilterOperator.IN],
                sendToUserId: [FilterOperator.EQ],
                isRead: [FilterOperator.EQ],
            },
        },
        self: {
            field: 'sendToUserId',
            currentUserValue: 'id',
        },
    },
    ProofOfEmploymentType: {
        class: ProofOfEmploymentType,
        paginateConfig: {
            sortableColumns: ['id', 'name'],
            defaultSortBy: [['id', 'ASC']],
            searchableColumns: ['name'],
            filterableColumns: {
                id: [FilterOperator.IN],
            },
        },
        reportableColumns: ['name'],
        noneditableColumns: ['id', 'createdAt', 'updatedAt', 'deletedAt'],
    },
    Report: {
        class: Report,
        paginateConfig: {
            sortableColumns: ['id'],
            defaultSortBy: [['id', 'ASC']],
            searchableColumns: ['comment'],
            filterableColumns: {
                id: [FilterOperator.IN],
            },
        },
        reportableColumns: ['id'],
        noneditableColumns: ['id', 'createdAt', 'updatedAt', 'deletedAt'],
    },
    DayofWeek: {
        class: DayofWeek,
        paginateConfig: {
            sortableColumns: ['id', 'name', 'value'],
            defaultSortBy: [['id', 'ASC']],
            searchableColumns: ['name', 'value'],
            filterableColumns: {
                id: [FilterOperator.IN],
            },
        },
        reportableColumns: ['name', 'value'],
        noneditableColumns: ['id', 'createdAt', 'updatedAt', 'deletedAt'],
    },
    Availability: {
        class: Availability,
        paginateConfig: {
            relations: [
                'mentor',
                'daysOfWeek',
                'servicesAccepted',
                'servicesAccepted.serviceType',
            ],
            sortableColumns: ['id', 'start', 'end'],
            defaultSortBy: [['id', 'ASC']],
            searchableColumns: ['servicesAccepted.serviceType.name'],
            filterableColumns: {
                id: [FilterOperator.IN],
                mentorId: [FilterOperator.EQ],
            },
        },
        reportableColumns: ['start', 'end', 'timezone'],
        noneditableColumns: ['id', 'createdAt', 'updatedAt', 'deletedAt'],
        self: {
            field: 'mentorId',
            currentUserValue: 'mentorId',
        },
    },
    Resume: {
        class: Resume,
        paginateConfig: {
            relations: ['file'],
            sortableColumns: ['id'],
            defaultSortBy: [['id', 'ASC']],
            searchableColumns: ['jobTitile'],
            filterableColumns: {
                id: [FilterOperator.IN],
                menteeId: [FilterOperator.EQ],
            },
        },
        reportableColumns: ['jobTitile'],
        noneditableColumns: ['id', 'createdAt', 'updatedAt', 'deletedAt'],
        self: {
            field: 'menteeId',
            currentUserValue: 'menteeId',
        },
    },
};
