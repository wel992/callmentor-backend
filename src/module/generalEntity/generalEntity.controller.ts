import {
    BadRequestException,
    Body,
    Controller,
    Delete,
    Get,
    InternalServerErrorException,
    Param,
    Query,
    Post,
    Put,
    UseGuards,
    ForbiddenException,
} from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';
import { DataSource } from 'typeorm';
import { Paginate, PaginateQuery, paginate, Paginated } from 'nestjs-paginate';
import { entityConfigs } from './entityConfigs';
import { RolesGuard } from '@/guards/roles.guard';
import { UpdateResult } from 'typeorm';
import * as moment from 'moment';
import { InjectDataSource } from '@nestjs/typeorm';
import { CurrentUser } from '@/decorators/currentUser.decorator';
import { CurrentUserType } from '@/decorators/currentUserType';

@Controller('general')
export class GeneralEntityController {
    constructor(
        @InjectDataSource()
        private dataSource: DataSource
    ) {}

    @UseGuards(AuthGuard('jwt'), RolesGuard(null, 'Read'))
    @Get('metadata/:entityType')
    public getMetadata(@Param('entityType') entityType: string): any {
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

    @UseGuards(AuthGuard('jwt'))
    @Get('self/:entityType')
    public async getAllSelf(
        @CurrentUser() user: CurrentUserType,
        @Param('entityType') entityType: string,
        @Paginate() query: PaginateQuery
    ): Promise<Paginated<any>> {
        const repository = this.dataSource.getRepository(entityType);
        const entityConfig = this.getEntityConfig(entityType);
        const { selfField, selfUserValue } = this.getSelfConfig(entityConfig, user);
        query.filter[selfField] = `$eq:${user[selfUserValue]}`;
        return paginate(query, repository, entityConfig['paginateConfig']);
    }

    @UseGuards(AuthGuard('jwt'))
    @Get('self/:entityType/:id')
    public async getSelf(
        @CurrentUser() user: CurrentUserType,
        @Param('entityType') entityType: string,
        @Param('id') id: number
    ): Promise<any> {
        const entityConfig = this.getEntityConfig(entityType);
        const { selfField, selfUserValue } = this.getSelfConfig(entityConfig, user);
        const repository = this.dataSource.getRepository(entityType);
        let relations = {};
        const configRelations =
            entityConfig.relations || entityConfig.paginateConfig?.relations || [];
        for (const re of configRelations) {
            relations = {
                ...relations,
                ...this.relationRecur(re.split('.')),
            };
        }
        const where = { id };
        where[selfField] = user[selfUserValue];
        return await repository.findOneOrFail({
            where,
            relations,
        });
    }

    @UseGuards(AuthGuard('jwt'))
    @Post('self/:entityType')
    public async createSelf(
        @CurrentUser() user: CurrentUserType,
        @Param('entityType') entityType: string,
        @Body() body: any
    ): Promise<any> {
        if (body.id && body.id > 0) {
            throw new BadRequestException('Use put for update!');
        }
        const entityConfig = this.getEntityConfig(entityType);
        const { selfField, selfUserValue } = this.getSelfConfig(entityConfig, user);
        body[selfField] = user[selfUserValue];
        return this.save(entityType, body);
    }

    @UseGuards(AuthGuard('jwt'))
    @Put('self/:entityType')
    public async updateSelf(
        @CurrentUser() user: CurrentUserType,
        @Param('entityType') entityType: string,
        @Body() body: any
    ): Promise<any> {
        if (!body.id || body.id < 0) {
            throw new BadRequestException('Use post for create!');
        }
        const entityConfig = this.getEntityConfig(entityType);
        const { selfField, selfUserValue } = this.getSelfConfig(entityConfig, user);
        const repository = this.dataSource.getRepository(entityType);
        const originalEntity = await repository.findOneOrFail({
            where: { id: body.id },
        });
        if (originalEntity[selfField] !== user[selfUserValue]) {
            throw new ForbiddenException(
                'You are not allowed to update entity that does not belong to you with this api'
            );
        }
        body[selfField] = user[selfUserValue];
        return this.save(entityType, body);
    }

    @UseGuards(AuthGuard('jwt'))
    @Delete('self/:entityType/:id')
    public async deleteSelf(
        @CurrentUser() user: CurrentUserType,
        @Param('entityType') entityType: string,
        @Param('id') id: number
    ): Promise<UpdateResult> {
        const entityConfig = this.getEntityConfig(entityType);
        const { selfField, selfUserValue } = this.getSelfConfig(entityConfig, user);
        const repository = this.dataSource.getRepository(entityType);
        const originalEntity = await repository.findOneOrFail({
            where: { id },
        });
        if (originalEntity[selfField] !== user[selfUserValue]) {
            throw new ForbiddenException(
                'You are not allowed to delete entity that does not belong to you with this api'
            );
        }
        return repository.softDelete(id);
    }

    @UseGuards(AuthGuard('jwt'), RolesGuard(null, 'Read'))
    @Get(':entityType')
    public async getAll(
        @Param('entityType') entityType: string,
        @Paginate() query: PaginateQuery
    ): Promise<Paginated<any>> {
        const repository = this.dataSource.getRepository(entityType);
        const entityConfig = this.getEntityConfig(entityType);
        return paginate(query, repository, entityConfig['paginateConfig']);
    }

    @UseGuards(AuthGuard('jwt'), RolesGuard(null, 'Read'))
    @Get(':entityType/:id')
    public async get(
        @Param('entityType') entityType: string,
        @Param('id') id: number
    ): Promise<any> {
        const entityConfig = this.getEntityConfig(entityType);
        const repository = this.dataSource.getRepository(entityType);
        let relations = {};
        const configRelations =
            entityConfig.relations || entityConfig.paginateConfig?.relations || [];
        for (const re of configRelations) {
            relations = {
                ...relations,
                ...this.relationRecur(re.split('.')),
            };
        }
        return await repository.findOneOrFail({
            where: { id },
            relations,
        });
    }

    @UseGuards(AuthGuard('jwt'), RolesGuard(null, 'Create'))
    @Post(':entityType')
    public async create(
        @Param('entityType') entityType: string,
        @Body() body: any
    ): Promise<any> {
        if (body.id && body.id > 0) {
            throw new BadRequestException('Use put for update!');
        }
        return this.save(entityType, body);
    }

    @UseGuards(AuthGuard('jwt'), RolesGuard(null, 'Update'))
    @Put(':entityType')
    public async update(
        @Param('entityType') entityType: string,
        @Body() body: any
    ): Promise<any> {
        if (!body.id || body.id < 0) {
            throw new BadRequestException('Use post for create!');
        }
        return this.save(entityType, body);
    }

    @UseGuards(AuthGuard('jwt'), RolesGuard(null, 'Delete'))
    @Delete(':entityType/:id')
    public async delete(
        @Param('entityType') entityType: string,
        @Param('id') id: number
    ): Promise<UpdateResult> {
        const repository = this.dataSource.getRepository(entityType);
        return repository.softDelete(id);
    }

    @UseGuards(AuthGuard('jwt'), RolesGuard(null, 'Read'))
    @Get('aggregate/:entityType')
    public async getAggregate(
        @Param('entityType') entityType: string,
        @Query('timeZoneOffset') timeZoneOffset: number,
        @Query('start') start: string,
        @Query('end') end: string
    ): Promise<any> {
        const localTimeZoneOffset = 0 - new Date(start).getTimezoneOffset() / 60;
        const startLocal = moment(start);
        const startLocalStr = startLocal.format('YYYY-MM-DD HH:mm:ss');
        const endLocal = moment(end);
        const endLocalStr = endLocal.format('YYYY-MM-DD HH:mm:ss');
        const data = await this.dataSource.query(
            `SELECT \
      DATE_FORMAT(CAST(CONVERT_TZ(createdAt,'${localTimeZoneOffset}:00','${timeZoneOffset}:00') AS DATE), '%Y-%m-%d') as dateStr,\
      count(*) as count FROM ${entityType.toLowerCase()}\
      where createdAt >= '${startLocalStr}' and createdAt <= '${endLocalStr}'\
      group by DATE_FORMAT(CAST(CONVERT_TZ(createdAt,'${localTimeZoneOffset}:00','${timeZoneOffset}:00') AS DATE), '%Y-%m-%d');`
        );

        const result = {};

        for (let m = startLocal; m.isBefore(endLocal); m.add(1, 'days')) {
            const thisDayStr = m.utcOffset(timeZoneOffset).format('YYYY-MM-DD');
            const thisDayData = data.find(d => d.dateStr === thisDayStr);
            result[thisDayStr] = thisDayData ? thisDayData.count : 0;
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

    private save(entityType: string, body: any): Promise<any> {
        const repository = this.dataSource.getRepository(entityType);
        return repository.save(body);
    }

    private getEntityConfig(entityType: string) {
        const entityConfig = entityConfigs[entityType];
        if (!entityConfig)
            throw new InternalServerErrorException('No config defined for this entity');
        return entityConfig;
    }

    private relationRecur(fields: string[]) {
        const field = fields.shift();
        const retVal = {};
        if (fields.length > 0) {
            retVal[field] = this.relationRecur(fields);
        } else {
            retVal[field] = true;
        }
        return retVal;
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
}
