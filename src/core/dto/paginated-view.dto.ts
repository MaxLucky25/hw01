export class PaginatedViewDto<T> {
    items: T[];
    totalCount: number;
    pagesCount: number;
    page: number;
    pageSize: number;

    static mapToView<T>(data: {
        items: T[];
        page: number;
        size: number;
        totalCount: number;
    }): PaginatedViewDto<T> {
        return {
            page: data.page,
            pageSize: data.size,
            totalCount: data.totalCount,
            pagesCount: Math.ceil(data.totalCount / data.size),
            items: data.items,
        };
    }
}
