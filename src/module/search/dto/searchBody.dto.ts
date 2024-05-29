export interface SearchBody {
    startTimeRange: Date[];
    serviceTypeId?: number[];
    expertiseId?: number[];
    locationId?: number[];
    priceRange?: number[];
    searchText?: string;
}
