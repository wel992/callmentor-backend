import {
    Body,
    Controller,
    Delete,
    Get,
    Param,
    Post,
    Put,
    UseGuards,
} from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';
import { Paginate, PaginateQuery, Paginated } from 'nestjs-paginate';
import { RolesGuard } from '@/guards/roles.guard';
import { UpdateResult } from 'typeorm';
import { CurrentUser } from '@/decorators/currentUser.decorator';
import { CurrentUserType } from '@/decorators/currentUserType';
import { GeneralEntityService } from './generalEntity.service';

@Controller('general')
export class GeneralEntityController {
    constructor(private readonly generalEntityService: GeneralEntityService) {}

    @UseGuards(AuthGuard('jwt'), RolesGuard(null, 'Read'))
    @Get('metadata/:entityType')
    public getMetadata(@Param('entityType') entityType: string): any {
        return this.generalEntityService.getMetadata(entityType);
    }

    @UseGuards(AuthGuard('jwt'))
    @Get('self/:entityType')
    public getAllSelf(
        @CurrentUser() user: CurrentUserType,
        @Param('entityType') entityType: string,
        @Paginate() query: PaginateQuery
    ): Promise<Paginated<any>> {
        return this.generalEntityService.getAll(user, entityType, query, true);
    }

    @UseGuards(AuthGuard('jwt'))
    @Get('self/:entityType/:id')
    public getSelf(
        @CurrentUser() user: CurrentUserType,
        @Param('entityType') entityType: string,
        @Param('id') id: number
    ): Promise<any> {
        return this.generalEntityService.get(user, entityType, id, true);
    }

    @UseGuards(AuthGuard('jwt'))
    @Post('self/:entityType')
    public createSelf(
        @CurrentUser() user: CurrentUserType,
        @Param('entityType') entityType: string,
        @Body() body: any
    ): Promise<any> {
        return this.generalEntityService.create(user, entityType, body, true);
    }

    @UseGuards(AuthGuard('jwt'))
    @Put('self/:entityType')
    public updateSelf(
        @CurrentUser() user: CurrentUserType,
        @Param('entityType') entityType: string,
        @Body() body: any
    ): Promise<any> {
        return this.generalEntityService.update(user, entityType, body, true);
    }

    @UseGuards(AuthGuard('jwt'))
    @Delete('self/:entityType/:id')
    public async deleteSelf(
        @CurrentUser() user: CurrentUserType,
        @Param('entityType') entityType: string,
        @Param('id') id: number
    ): Promise<UpdateResult> {
        return this.generalEntityService.delete(user, entityType, id, true);
    }

    @UseGuards(AuthGuard('jwt'), RolesGuard(null, 'Read'))
    @Get(':entityType')
    public async getAll(
        @CurrentUser() user: CurrentUserType,
        @Param('entityType') entityType: string,
        @Paginate() query: PaginateQuery
    ): Promise<Paginated<any>> {
        return this.generalEntityService.getAll(user, entityType, query);
    }

    @UseGuards(AuthGuard('jwt'), RolesGuard(null, 'Read'))
    @Get(':entityType/:id')
    public async get(
        @CurrentUser() user: CurrentUserType,
        @Param('entityType') entityType: string,
        @Param('id') id: number
    ): Promise<any> {
        return this.generalEntityService.get(user, entityType, id);
    }

    @UseGuards(AuthGuard('jwt'), RolesGuard(null, 'Create'))
    @Post(':entityType')
    public create(
        @CurrentUser() user: CurrentUserType,
        @Param('entityType') entityType: string,
        @Body() body: any
    ): Promise<any> {
        return this.generalEntityService.create(user, entityType, body);
    }

    @UseGuards(AuthGuard('jwt'), RolesGuard(null, 'Update'))
    @Put(':entityType')
    public update(
        @CurrentUser() user: CurrentUserType,
        @Param('entityType') entityType: string,
        @Body() body: any
    ): Promise<any> {
        return this.generalEntityService.update(user, entityType, body);
    }

    @UseGuards(AuthGuard('jwt'), RolesGuard(null, 'Delete'))
    @Delete(':entityType/:id')
    public async delete(
        @CurrentUser() user: CurrentUserType,
        @Param('entityType') entityType: string,
        @Param('id') id: number
    ): Promise<UpdateResult> {
        return this.generalEntityService.delete(user, entityType, id);
    }
}
