import { useDrives } from "@/features/drives/queries";
import { useDrivesFilters } from "./useDrivesFilters";
import { useDriveActions } from "./useDriveActions";
import type { DrivesSearch } from "@/features/drives/schemas";

export function useDrivesPage(
  searchParams: DrivesSearch,
  routeFullPath: string,
) {
  const filters = useDrivesFilters(searchParams, routeFullPath);
  const actions = useDriveActions();

  const { data, isLoading, isFetching } = useDrives(filters.queryParams);

  const drives = data?.data ?? [];
  const pagination = data?.meta;

  const stats = {
    totalDrives: pagination?.totalCount ?? 0,
    totalFiles: drives.reduce((sum, d) => sum + (d.fileCount ?? 0), 0),
    totalMembers: drives.reduce((sum, d) => sum + (d.memberCount ?? 0), 0),
  };

  return {
    drives,
    pagination,
    isLoading,
    isFetching,
    stats,
    ...filters,
    ...actions,
  };
}
