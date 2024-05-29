import { Controller, Get, Query } from '@nestjs/common';
import { CurrentUser } from '@/decorators/currentUser.decorator';
import { CurrentUserType } from '@/decorators/currentUserType';
import { SearchService } from './search.service';
import { SearchBody, SearchFilter, searchBodyToFilter } from './dto/searchBody.dto';

@Controller('search')
export class SearchController {
    constructor(private readonly searchService: SearchService) {}

    @Get('/')
    public async search(
        @CurrentUser() user: CurrentUserType,
        @Query() searchPayload: SearchBody
    ): Promise<any> {
        const retVal = await this.searchService.search(searchBodyToFilter(searchPayload));

        return {
            data: retVal,
            meta: {
                totalItems: retVal.length,
            },
        };
    }
}
