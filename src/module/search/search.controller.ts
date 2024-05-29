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
import { RolesGuard } from '@/guards/roles.guard';
import { CurrentUser } from '@/decorators/currentUser.decorator';
import { CurrentUserType } from '@/decorators/currentUserType';
import { Mentor } from '@/entity/mentor.entity';
import { SearchService } from './search.service';
import { SearchBody } from './dto/searchBody.dto';

@Controller('search')
export class SearchController{
    constructor(private readonly searchService: SearchService) {}

    @UseGuards(AuthGuard('jwt'), RolesGuard(null, 'Read'))
    @Get('/')
    public async search(
        @CurrentUser() user: CurrentUserType,
        @Body() searchPayload: SearchBody
    ): Promise<Mentor[]> {
        return await this.searchService.search(searchPayload);
    }
}




    