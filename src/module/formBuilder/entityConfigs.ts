// import { FilterOperator } from 'nestjs-paginate';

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
            relations: ['user'],
            sortableColumns: ['id', 'user.email', 'user.firstName', 'user.lastName'],
            defaultSortBy: [['id', 'DESC']],
            searchableColumns: ['user.email', 'user.firstName', 'user.lastName'],
        },
        reportableColumns: ['user'],
        noneditableColumns: ['id', 'service', 'timeslot', 'createdAt', 'updatedAt', 'deletedAt'],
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
