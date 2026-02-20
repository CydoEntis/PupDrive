import { useNavigate } from "@tanstack/react-router";
import type { DrivesSearch } from "@/features/drives/schemas";
import type { GetDrivesParams } from "@/features/drives/types";
import { SORT_FIELDS, SORT_ORDER } from "@/lib/constants";

const PAGE_SIZE = 10;

export function useDrivesFilters(searchParams: DrivesSearch, routeFullPath: string) {
  const navigate = useNavigate({ from: routeFullPath });

  const search = searchParams.search ?? "";
  const sortBy = searchParams.sortBy ?? SORT_FIELDS.NAME;
  const sortOrder = searchParams.sortOrder ?? SORT_ORDER.ASC;
  const page = searchParams.page ?? 1;

  const updateSearch = (updates: Partial<DrivesSearch>) => {
    navigate({
      search: (prev) => {
        const newSearch = { ...prev, ...updates };
        if (newSearch.search === "") delete newSearch.search;
        if (newSearch.sortBy === SORT_FIELDS.NAME) delete newSearch.sortBy;
        if (newSearch.sortOrder === SORT_ORDER.ASC) delete newSearch.sortOrder;
        if (newSearch.page === 1) delete newSearch.page;
        return newSearch;
      },
      replace: true,
    });
  };

  const queryParams: GetDrivesParams = {
    searchTerm: search || undefined,
    sortBy: sortBy as GetDrivesParams["sortBy"],
    ascending: sortOrder === SORT_ORDER.ASC,
    page,
    pageSize: PAGE_SIZE,
  };

  const handleSort = (column: GetDrivesParams["sortBy"]) => {
    if (sortBy === column) {
      updateSearch({ sortOrder: sortOrder === SORT_ORDER.ASC ? SORT_ORDER.DESC : SORT_ORDER.ASC, page: 1 });
    } else {
      updateSearch({ sortBy: column, sortOrder: SORT_ORDER.ASC, page: 1 });
    }
  };

  return {
    search,
    sortBy,
    sortOrder,
    page,
    queryParams,
    updateSearch,
    handleSort,
  };
}
