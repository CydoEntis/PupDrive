import { useNavigate } from "@tanstack/react-router";
import type { UsersSearch } from "@/features/admin/schemas";
import type { GetUsersParams } from "@/features/admin/types";
import { SORT_FIELDS, SORT_ORDER, FILTER_ALL, USER_STATUS_FILTERS, USER_VERIFIED_FILTERS } from "@/lib/constants";

const PAGE_SIZE = 10;

export function useUsersFilters(searchParams: UsersSearch, routeFullPath: string) {
  const navigate = useNavigate({ from: routeFullPath });

  const search = searchParams.search ?? "";
  const roleFilter = searchParams.role ?? FILTER_ALL;
  const statusFilter = searchParams.status ?? USER_STATUS_FILTERS.ALL;
  const verifiedFilter = searchParams.verified ?? USER_VERIFIED_FILTERS.ALL;
  const sortBy = searchParams.sortBy ?? SORT_FIELDS.EMAIL;
  const sortOrder = searchParams.sortOrder ?? SORT_ORDER.ASC;
  const page = searchParams.page ?? 1;

  const updateSearch = (updates: Partial<UsersSearch>) => {
    navigate({
      search: (prev) => {
        const newSearch = { ...prev, ...updates };
        if (newSearch.search === "") delete newSearch.search;
        if (newSearch.role === FILTER_ALL) delete newSearch.role;
        if (newSearch.status === USER_STATUS_FILTERS.ALL) delete newSearch.status;
        if (newSearch.verified === USER_VERIFIED_FILTERS.ALL) delete newSearch.verified;
        if (newSearch.sortBy === SORT_FIELDS.EMAIL) delete newSearch.sortBy;
        if (newSearch.sortOrder === SORT_ORDER.ASC) delete newSearch.sortOrder;
        if (newSearch.page === 1) delete newSearch.page;
        return newSearch;
      },
      replace: true,
    });
  };

  const queryParams: GetUsersParams = {
    search: search || undefined,
    role: roleFilter !== FILTER_ALL ? roleFilter : undefined,
    isLocked: statusFilter === USER_STATUS_FILTERS.LOCKED ? true : statusFilter === USER_STATUS_FILTERS.ACTIVE ? false : undefined,
    isVerified: verifiedFilter === USER_VERIFIED_FILTERS.VERIFIED ? true : verifiedFilter === USER_VERIFIED_FILTERS.UNVERIFIED ? false : undefined,
    sortBy: sortBy as GetUsersParams["sortBy"],
    sortOrder: sortOrder as GetUsersParams["sortOrder"],
    page,
    pageSize: PAGE_SIZE,
  };

  const handleSort = (column: GetUsersParams["sortBy"]) => {
    if (sortBy === column) {
      updateSearch({ sortOrder: sortOrder === SORT_ORDER.ASC ? SORT_ORDER.DESC : SORT_ORDER.ASC, page: 1 });
    } else {
      updateSearch({ sortBy: column, sortOrder: SORT_ORDER.ASC, page: 1 });
    }
  };

  return {
    search,
    roleFilter,
    statusFilter,
    verifiedFilter,
    sortBy,
    sortOrder,
    page,
    queryParams,
    updateSearch,
    handleSort,
  };
}
