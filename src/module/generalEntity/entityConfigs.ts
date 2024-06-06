import { CurrentUserType } from '@/decorators/currentUserType';
import { FilterOperator, FilterSuffix } from 'nestjs-paginate';

export const entityConfigs = {
    User: {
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
        reportableColumns: ['id'],
        noneditableColumns: ['id', 'createdAt', 'updatedAt', 'deletedAt'],
        self: {
            field: 'mentorId',
            currentUserValue: 'mentorId',
        },
    },
    Mentor: {
        paginateConfig: {
            relations: [
                'user',
                'user.avatar',
                'field',
                'expertise',
                'location',
                'service',
                'service.serviceType',
                'service.timeslotsAvailable',
                'serviceForSearch',
                'serviceForSearch.serviceType',
                'serviceForSearch.timeslotsAvailable',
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
                'serviceForSearch.serviceType.name',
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
                'service.id',
                'service.serviceType.id',
                'service.serviceType.name',
                'service.serviceType.order',
                'expertise.id',
                'expertise.name',
                'ifProvideReferral',
            ],
            filterableColumns: {
                id: [FilterOperator.IN],
                userId: [FilterOperator.EQ],
                'serviceForSearch.serviceTypeId': [FilterOperator.IN],
                locationId: [FilterOperator.IN],
                company: [FilterOperator.IN],
                jobTitle: [FilterOperator.IN],
                'expertise.id': [FilterOperator.IN],
                fieldId: [FilterOperator.IN],
                'serviceForSearch.timeslotsAvailable.start': [
                    FilterOperator.BTW,
                    FilterOperator.GTE,
                ],
                'serviceForSearch.timeslotsAvailable.end': [FilterOperator.BTW],
                'serviceForSearch.price': [FilterOperator.BTW],
                'serviceForSearch.isAvailable': [FilterOperator.EQ],
                'service.isAvailable': [FilterOperator.EQ],
                'service.timeslotsAvailable.start': [
                    FilterOperator.BTW,
                    FilterOperator.GTE,
                ],
                'service.timeslotsAvailable.end': [FilterOperator.BTW],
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
        relations: ['user', 'user.avatar', 'field', 'location', 'expertise', 'language'],
    },
    UserRole: {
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
    Field: {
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
    JobTitle: {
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
        paginateConfig: {
            sortableColumns: ['id', 'city'],
            defaultSortBy: [['id', 'ASC']],
            searchableColumns: ['city'],
            filterableColumns: {
                id: [FilterOperator.IN],
            },
        },
        reportableColumns: ['city'],
        noneditableColumns: ['id', 'createdAt', 'updatedAt', 'deletedAt'],
    },
    ServiceType: {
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
        paginateConfig: {
            relations: ['serviceType', 'files', 'timeslotsAvailable'],
            sortableColumns: ['serviceType.name', 'serviceType.order'],
            defaultSortBy: [['serviceType.order', 'ASC']],
            searchableColumns: ['serviceType.name', 'description', 'duration', 'price'],
            filterableColumns: {
                id: [FilterOperator.IN],
                mentorId: [FilterOperator.EQ],
                isAvailable: [FilterOperator.EQ],
                'timeslotsAvailable.start': [FilterOperator.GTE],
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
    WorkPermitType: {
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
            ],
            sortableColumns: ['meeting.start'],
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
        relations: ['meetingStatus', 'zoomMeeting'],
    },
    Expertise: {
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
    Language: {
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
    JobType: {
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
    Experience: {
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
        paginateConfig: {
            sortableColumns: ['createdAt'],
            defaultSortBy: [['createdAt', 'DESC']],
            searchableColumns: ['notificationContent'],
            filterableColumns: {
                id: [FilterOperator.IN],
                sendToUserId: [FilterOperator.EQ],
                // isRead: [FilterOperator.EQ],
            },
        },
        self: {
            field: 'sendToUserId',
            currentUserValue: 'id',
        },
    },
    ProofOfEmploymentType: {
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
};
