export interface SearchBody {
    startTimeRange: string;
    serviceTypeId?: string;
    expertiseId?: string;
    locationId?: string;
    priceRange?: string;
    searchText?: string;
}

export interface SearchFilter {
    startTimeRange: Date[];
    serviceTypeId?: number[];
    expertiseId?: number[];
    locationId?: number[];
    priceRange?: number[];
    searchText?: string;
}

export const searchBodyToFilter = (searchPayload: SearchBody): SearchFilter => {
    const searchFilter = {};
    if (searchPayload.startTimeRange) {
        searchFilter['startTimeRange'] = searchPayload.startTimeRange
            .split(',')
            .map(time => new Date(time));
    }
    if (searchPayload.serviceTypeId) {
        searchFilter['serviceTypeId'] = searchPayload.serviceTypeId
            .split(',')
            .map(id => parseInt(id, 10));
    }
    if (searchPayload.expertiseId) {
        searchFilter['expertiseId'] = searchPayload.expertiseId
            .split(',')
            .map(id => parseInt(id, 10));
    }
    if (searchPayload.locationId) {
        searchFilter['locationId'] = searchPayload.locationId
            .split(',')
            .map(id => parseInt(id, 10));
    }
    if (searchPayload.priceRange) {
        searchFilter['priceRange'] = searchPayload.priceRange
            .split(',')
            .map(price => parseInt(price, 10));
    }
    if (searchPayload.searchText) {
        searchFilter['searchText'] = searchPayload.searchText;
    }
    return searchFilter as SearchFilter;
};
