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
