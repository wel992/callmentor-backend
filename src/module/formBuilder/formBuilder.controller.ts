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
} from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';
import { DataSource } from 'typeorm';
import { Paginate, PaginateQuery, paginate, Paginated } from 'nestjs-paginate';
import { entityConfigs } from './entityConfigs';
import { RolesGuard } from '@/guards/roles.guard';
import { UpdateResult } from 'typeorm';
import * as moment from 'moment';
import { InjectDataSource } from '@nestjs/typeorm';

@Controller('formBuilder')
export class FormBuilderController {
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
                    type = 'input';
                    subType = 'datetime-local';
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

        const entityConfig = entityConfigs[entityType];
        if (!entityConfig)
            throw new InternalServerErrorException(
                '该entity没有定义config，请到entityConfigs.ts中定义'
            );

        return {
            columnMetadata,
            entityConfig,
        };
    }

    @UseGuards(AuthGuard('jwt'), RolesGuard(null, 'Read'))
    @Get('general/:entityType')
    public async getAll(
        @Param('entityType') entityType: string,
        @Paginate() query: PaginateQuery
    ): Promise<Paginated<any>> {
        const repository = this.dataSource.getRepository(entityType);
        const entityConfig = entityConfigs[entityType];
        if (!entityConfig)
            throw new InternalServerErrorException(
                '该entity没有定义config，请到entityPaginateConfig.ts中定义'
            );
        return paginate(query, repository, entityConfig['paginateConfig']);
    }

    @UseGuards(AuthGuard('jwt'), RolesGuard(null, 'Read'))
    @Get('general/:entityType/:id')
    public async get(
        @Param('entityType') entityType: string,
        @Param('id') id: number
    ): Promise<any> {
        const entityConfig = entityConfigs[entityType];
        if (!entityConfig)
            throw new InternalServerErrorException(
                '该entity没有定义config，请到entityPaginateConfig.ts中定义'
            );

        const repository = this.dataSource.getRepository(entityType);

        // let tempBuilder = repository
        //     .createQueryBuilder(entityType)
        //     .where(`${entityType}.id = :id`, { id });

        // if (entityConfig.m2mRelations) {
        //     for (const m2mRelation of entityConfig.m2mRelations) {
        //         tempBuilder = tempBuilder.leftJoinAndSelect(
        //             m2mRelation.field,
        //             m2mRelation.table
        //         );
        //     }
        // }
        // return tempBuilder.getOneOrFail();

        const relations = {};
        if (entityConfig.paginateConfig?.relations) {
            for (const re of entityConfig.paginateConfig.relations) {
                relations[re] = true;
            }
        }
        return await repository.findOneOrFail({
            where: { id },
            relations,
        });
    }

    @UseGuards(AuthGuard('jwt'), RolesGuard(null, 'Create'))
    @Post('general/:entityType')
    public async create(
        @Param('entityType') entityType: string,
        @Body() body: any
    ): Promise<any> {
        if (body.id && body.id > 0) {
            throw new BadRequestException('update请用put!');
        }
        return this.save(entityType, body);
    }

    @UseGuards(AuthGuard('jwt'), RolesGuard(null, 'Update'))
    @Put('general/:entityType')
    public async update(
        @Param('entityType') entityType: string,
        @Body() body: any
    ): Promise<any> {
        if (!body.id || body.id < 0) {
            throw new BadRequestException('create请用post!');
        }
        return this.save(entityType, body);
    }

    @UseGuards(AuthGuard('jwt'), RolesGuard(null, 'Delete'))
    @Delete('general/:entityType/:id')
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
}
