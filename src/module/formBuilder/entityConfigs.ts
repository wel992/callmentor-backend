// import { FilterOperator } from 'nestjs-paginate';

import { FilterOperator } from 'nestjs-paginate';

export const entityConfigs = {
    User: {
        paginateConfig: {
            relations: ['userRoles', 'avatar'],
            sortableColumns: ['id', 'email', 'firstName', 'lastName'],
            defaultSortBy: [['id', 'DESC']],
            searchableColumns: ['email', 'firstName', 'lastName'],
        },
        reportableColumns: ['avatarId', 'email', 'firstName', 'lastName', 'userRoles'],
        noneditableColumns: ['id', 'isSuperadmin', 'createdAt', 'updatedAt', 'deletedAt'],
    },
    Mentor: {
        paginateConfig: {
            relations: ['user', 'jobOffer', 'workPermit'],
            sortableColumns: ['id', 'user.email', 'user.firstName', 'user.lastName'],
            defaultSortBy: [['id', 'DESC']],
            searchableColumns: ['user.email', 'user.firstName', 'user.lastName'],
        },
        reportableColumns: ['user'],
        noneditableColumns: [
            'id',
            'service',
            'timeslot',
            'createdAt',
            'updatedAt',
            'deletedAt',
        ],
    },
    UserRole: {
        paginateConfig: {
            sortableColumns: ['id', 'name'],
            defaultSortBy: [['id', 'ASC']],
            searchableColumns: ['name'],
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
        },
        reportableColumns: ['name', 'location', 'size'],
        noneditableColumns: ['id', 'createdAt', 'updatedAt', 'deletedAt'],
    },
    Company: {
        paginateConfig: {
            sortableColumns: ['id', 'name'],
            defaultSortBy: [['id', 'ASC']],
            searchableColumns: ['name'],
        },
        reportableColumns: ['name'],
        noneditableColumns: ['id', 'createdAt', 'updatedAt', 'deletedAt'],
    },
    Field: {
        paginateConfig: {
            sortableColumns: ['id', 'name'],
            defaultSortBy: [['id', 'ASC']],
            searchableColumns: ['name'],
        },
        reportableColumns: ['name'],
        noneditableColumns: ['id', 'createdAt', 'updatedAt', 'deletedAt'],
    },
    JobTitle: {
        paginateConfig: {
            sortableColumns: ['id', 'name'],
            defaultSortBy: [['id', 'ASC']],
            searchableColumns: ['name'],
        },
        reportableColumns: ['name'],
        noneditableColumns: ['id', 'createdAt', 'updatedAt', 'deletedAt'],
    },
    Location: {
        paginateConfig: {
            sortableColumns: ['id', 'city'],
            defaultSortBy: [['id', 'ASC']],
            searchableColumns: ['city'],
        },
        reportableColumns: ['city'],
        noneditableColumns: ['id', 'createdAt', 'updatedAt', 'deletedAt'],
    },
    ServiceType: {
        paginateConfig: {
            sortableColumns: ['id', 'name'],
            defaultSortBy: [['id', 'ASC']],
            searchableColumns: ['name'],
        },
        reportableColumns: ['name'],
        noneditableColumns: ['id', 'createdAt', 'updatedAt', 'deletedAt'],
    },
    Service: {
        paginateConfig: {
            relations: ['serviceType'],
            sortableColumns: ['serviceType.name'],
            defaultSortBy: [['id', 'ASC']],
            searchableColumns: ['serviceType.name', 'description', 'duration', 'price'],
            filterableColumns: {
                mentorId: [FilterOperator.EQ],
            },
        },
        reportableColumns: ['serviceType', 'duration', 'price'],
        noneditableColumns: ['id', 'createdAt', 'updatedAt', 'deletedAt'],
    },
    Timeslot: {
        paginateConfig: {
            relations: ['servicesAccepted'],
            sortableColumns: ['start', 'end'],
            defaultSortBy: [['start', 'DESC']],
            searchableColumns: ['start', 'end'],
        },
        reportableColumns: ['start', 'end'],
        noneditableColumns: ['id', 'createdAt', 'updatedAt', 'deletedAt'],
    },
    MentorStatus: {
        paginateConfig: {
            sortableColumns: ['id', 'name'],
            defaultSortBy: [['id', 'ASC']],
            searchableColumns: ['name'],
        },
        reportableColumns: ['name'],
        noneditableColumns: ['id', 'createdAt', 'updatedAt', 'deletedAt'],
    },
    WorkPermitType: {
        paginateConfig: {
            sortableColumns: ['id', 'name'],
            defaultSortBy: [['id', 'ASC']],
            searchableColumns: ['name'],
        },
        reportableColumns: ['name'],
        noneditableColumns: ['id', 'createdAt', 'updatedAt', 'deletedAt'],
    },
    Meeting: {
        paginateConfig: {
            relations: [
                'meetingStatus',
                'mentor',
                'mentee',
                'service',
                'timeslot',
                'mentor.jobTitle',
                'mentor.location',
                'mentor.company',
                'mentee.school',
                'mentee.degree',
            ],
            sortableColumns: ['id'],
            defaultSortBy: [['id', 'ASC']],
            searchableColumns: [],
            filterableColumns: {
                mentorId: [FilterOperator.EQ],
                menteeId: [FilterOperator.EQ],
                'meetingStatus.name': [FilterOperator.EQ],
            },
        },
        reportableColumns: ['meetingStatusId'],
        noneditableColumns: ['id', 'createdAt', 'updatedAt', 'deletedAt'],
    }
    // Notification: {
    //     paginateConfig: {
    //         sortableColumns: ['createdAt'],
    //         defaultSortBy: [['createdAt', 'DESC']],
    //         searchableColumns: ['content'],
    //         filterableColumns: {
    //             receiverId: [FilterOperator.EQ],
    //             isRead: [FilterOperator.EQ],
    //         },
    //     },
    // },
};
