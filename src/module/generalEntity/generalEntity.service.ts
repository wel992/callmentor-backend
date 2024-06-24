import { CurrentUserType } from '@/decorators/currentUserType';
import {
    Inject,
    BadRequestException,
    ForbiddenException,
    InternalServerErrorException,
} from '@nestjs/common';
import { InjectDataSource } from '@nestjs/typeorm';
import { PaginateQuery, paginate } from 'nestjs-paginate';
import { DataSource, In } from 'typeorm';
import { entityConfigs } from './entityConfigs';
import { MailerService } from '@nestjs-modules/mailer';

export class GeneralEntityService {
    constructor(
        @InjectDataSource()
        private dataSource: DataSource,
        @Inject(MailerService)
        private readonly mailerService: MailerService
    ) {}

    getMetadata(entityType: string) {
        const repository = this.dataSource.getRepository(entityType);
        const metadata = repository.metadata.ownColumns;
        const columnMetadata = [];
        for (const col of metadata) {
            let colType = '';
            const key = col.propertyName;
            let fieldName = this.variableName2fieldName(key);
            switch (typeof col.type) {
                case 'function':
                    colType = col.type.name;
                    break;
                default:
                    colType = col.type.toString();
            }

            if (col.relationMetadata) {
                colType = col.relationMetadata.relationType;
                fieldName = this.variableName2fieldName(
                    col.relationMetadata.propertyName
                );
            }

            let type = '';
            let subType = '';
            switch (colType.toLowerCase()) {
                case 'number':
                    type = 'input';
                    subType = 'number';
                    break;
                case 'date':
                case 'timestamp':
                    type = 'datepicker';
                    subType = 'dateTime';
                    break;
                case 'one-to-one':
                case 'many-to-one':
                    type = 'select';
                    const relationMetadata = col.relationMetadata;
                    subType =
                        typeof relationMetadata.type === 'function'
                            ? relationMetadata.type['name']
                            : relationMetadata.type.toString();
                    break;
                case 'longtext':
                    type = 'textarea';
                    break;
                case 'string':
                default:
                    type = 'input';
                    subType = 'text';
            }

            columnMetadata.push({
                key,
                type,
                subType,
                fieldName,
                required: !col.isNullable,
            });
        }

        // handle many-to-many
        for (const rel of repository.metadata.manyToManyRelations) {
            const key = rel.propertyName;
            const fieldName = this.variableName2fieldName(rel.propertyName);
            const type = 'multiselect';
            const subType =
                typeof rel.type === 'function' ? rel.type['name'] : rel.type.toString();
            columnMetadata.push({
                key,
                type,
                subType,
                fieldName,
                required: false,
            });
        }

        const entityConfig = this.getEntityConfig(entityType);

        return {
            columnMetadata,
            entityConfig,
        };
    }

    getAll(
        user: CurrentUserType,
        entityType: string,
        query: PaginateQuery,
        ifSelf: boolean = false
    ) {
        const repository = this.dataSource.getRepository(entityType);
        const entityConfig = this.getEntityConfig(entityType);
        if (ifSelf) {
            const { selfField, selfUserValue } = this.getSelfConfig(entityConfig, user);
            if (!query.filter) {
                query.filter = {};
            }
            query.filter[selfField] = `$eq:${user[selfUserValue]}`;
        }
        return paginate(query, repository, entityConfig['paginateConfig']);
    }

    get(user: CurrentUserType, entityType: string, id: number, ifSelf: boolean = false) {
        const entityConfig = this.getEntityConfig(entityType);
        const repository = this.dataSource.getRepository(entityType);
        const relations = {};
        const configRelations =
            entityConfig.relations || entityConfig.paginateConfig?.relations || [];
        for (const re of configRelations) {
            this.relationRecur(relations, re.split('.'));
        }
        const where = {};

        if (id > 0) {
            where['id'] = id;
        }

        if (ifSelf) {
            const { selfField, selfUserValue } = this.getSelfConfig(entityConfig, user);
            this.relationRecur(where, selfField.split('.'), user[selfUserValue]);
        }

        return repository
            .findOneOrFail({
                where,
                relations,
            })
            .catch(e => {
                throw new ForbiddenException('You are not allowed to access this');
            });
    }

    create(
        user: CurrentUserType,
        entityType: string,
        entities: any,
        ifSelf: boolean = false
    ) {
        if (!Array.isArray(entities)) {
            entities = [entities];
        }
        if (entities.find(entity => entity.id && entity.id > 0)) {
            throw new BadRequestException('Use put for update!');
        }
        const entityConfig = this.getEntityConfig(entityType);
        if (ifSelf) {
            const { selfField, selfUserValue } = this.getSelfConfig(entityConfig, user);
            if (
                entities.find(entity => {
                    let value = entity;
                    for (const field of selfField.split('.')) {
                        value = value[field];
                    }
                    return value !== user[selfUserValue];
                })
            ) {
                throw new ForbiddenException(
                    'You are not allowed to create entity that does not belong to you with this api'
                );
            }
        }
        return this.save(user, entityType, entities);
    }

    async update(
        user: CurrentUserType,
        entityType: string,
        entities: any,
        ifSelf: boolean = false
    ) {
        if (!Array.isArray(entities)) {
            entities = [entities];
        }
        if (entities.find(b => !b.id || b.id < 0)) {
            throw new BadRequestException('Use post for create!');
        }
        const entityConfig = this.getEntityConfig(entityType);
        const repository = this.dataSource.getRepository(entityType);
        if (ifSelf) {
            const { selfField, selfUserValue } = this.getSelfConfig(entityConfig, user);
            const originalEntities = await repository.find({
                where: { id: In(entities.map(entity => entity.id)) },
            });
            if (
                originalEntities.find(originalEntity => {
                    let originalValue = originalEntity;
                    for (const field of selfField.split('.')) {
                        originalValue = originalValue[field];
                    }
                    return originalValue !== user[selfUserValue];
                })
            ) {
                throw new ForbiddenException(
                    'You are not allowed to update entity that does not belong to you with this api'
                );
            }
        }

        return this.save(user, entityType, entities);
    }

    async delete(
        user: CurrentUserType,
        entityType: string,
        id: number,
        ifSelf: boolean = false
    ) {
        const entityConfig = this.getEntityConfig(entityType);
        const repository = this.dataSource.getRepository(entityType);
        if (ifSelf) {
            const { selfField, selfUserValue } = this.getSelfConfig(entityConfig, user);
            const originalEntity = await repository.findOneOrFail({
                where: { id },
            });
            if (originalEntity[selfField] !== user[selfUserValue]) {
                throw new ForbiddenException(
                    'You are not allowed to delete entity that does not belong to you with this api'
                );
            }
        }

        return repository.softDelete(id);
    }

    private getEntityConfig(entityType: string) {
        const entityConfig = entityConfigs[entityType];
        if (!entityConfig)
            throw new InternalServerErrorException('No config defined for this entity');
        return entityConfig;
    }

    private getSelfConfig(entityConfig, currentUser) {
        if (!entityConfig.self) {
            throw new InternalServerErrorException('Do not have self');
        }
        const field = entityConfig.self.field;
        const userValue = entityConfig.self.currentUserValue;
        return {
            selfField: typeof field === 'function' ? field(currentUser) : field,
            selfUserValue:
                typeof userValue === 'function' ? userValue(currentUser) : userValue,
        };
    }

    private relationRecur(relations: any, fields: string[], value: any = true) {
        const field = fields.shift();
        if (!relations[field] && fields.length === 0) {
            relations[field] = value;
        } else if (!relations[field] || relations[field] === value) {
            relations[field] = {};
            this.relationRecur(relations[field], fields, value);
        } else if (relations[field] && fields.length !== 0) {
            this.relationRecur(relations[field], fields, value);
        }
    }

    private async save(
        currentUser: CurrentUserType,
        entityType: string,
        entities: any[]
    ): Promise<any[]> {
        const repository = this.dataSource.getRepository(entityType);

        const createdEntities = repository.create(entities) as any[];
        const result = await repository.save(createdEntities);

        for (const entity of entities) {
            // after save
            switch (entityType) {
                case 'Report':
                    if (!entity.id || entity.id <= 0) {
                        // send email to callmentor
                        const callmentorReportReceivers = [
                            'lishang9412@gmail.com',
                            'info@call-mentor.com',
                        ];
                        const reportContent = JSON.stringify(result);
                        const mailOptions = {
                            to: callmentorReportReceivers, // list of receivers
                            from: {
                                name: 'Callmentor',
                                address: process.env.EMAIL_SENDER, // sender address
                            },
                            subject: 'Callmentor: New Report', // Subject line
                            template: './email_template',
                            context: {
                                content: reportContent,
                            },
                        };
                        this.mailerService.sendMail(mailOptions);

                        // send email to mentee
                        this.mailerService.sendMail({
                            to: currentUser.email,
                            bcc: 'info@call-mentor.com',
                            from: {
                                name: 'Callmentor',
                                address: process.env.EMAIL_SENDER, // sender address
                            },
                            subject: 'Callmentor: We Have Received Your Report', // Subject line
                            template: './email_template',
                            context: {
                                content:
                                    'We have received your report. The Callmentor team is working on processing it and will get back to you as soon as possible.',
                            },
                        });
                    }
                    break;
                default:
                    break;
            }
        }

        return result;
    }

    private variableName2fieldName(variableName: string) {
        let retVal = '';
        for (const c of variableName) {
            if (c.toUpperCase() === c && retVal) {
                retVal += ' ';
            }
            retVal += retVal ? c : c.toUpperCase();
        }
        return retVal;
    }
}
