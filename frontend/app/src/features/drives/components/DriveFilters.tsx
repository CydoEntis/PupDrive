import { ArrowUpDown } from "lucide-react";
import { SORT_FIELDS, SORT_ORDER } from "@/lib/constants";
import { SearchInput } from "@/components/ui/search-input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

interface DriveFiltersProps {
  search: string;
  sortBy: string;
  sortOrder: string;
  onSearchChange: (value: string) => void;
  onSortChange: (sortBy: string, sortOrder: string) => void;
}

export function DriveFilters({
  search,
  sortBy,
  sortOrder,
  onSearchChange,
  onSortChange,
}: DriveFiltersProps) {
  const sortValue = `${sortBy}-${sortOrder}`;

  const handleSortSelect = (value: string) => {
    const [newSortBy, newSortOrder] = value.split("-");
    onSortChange(newSortBy, newSortOrder);
  };

  return (
    <div className="flex w-full flex-col gap-3 sm:flex-row sm:items-center">
      <SearchInput
        value={search}
        onSearch={onSearchChange}
        placeholder="Search drives by name..."
        showButton
        className="flex-1"
      />
      <Select value={sortValue} onValueChange={handleSortSelect}>
        <SelectTrigger className="w-full sm:w-44">
          <ArrowUpDown className="mr-2 h-4 w-4 text-muted-foreground" />
          <SelectValue placeholder="Sort by" />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value={`${SORT_FIELDS.NAME}-${SORT_ORDER.ASC}`}>Name A-Z</SelectItem>
          <SelectItem value={`${SORT_FIELDS.NAME}-${SORT_ORDER.DESC}`}>Name Z-A</SelectItem>
          <SelectItem value={`${SORT_FIELDS.CREATED_AT}-${SORT_ORDER.DESC}`}>Newest first</SelectItem>
          <SelectItem value={`${SORT_FIELDS.CREATED_AT}-${SORT_ORDER.ASC}`}>Oldest first</SelectItem>
          <SelectItem value={`${SORT_FIELDS.STORAGE_USED}-${SORT_ORDER.DESC}`}>Most storage</SelectItem>
          <SelectItem value={`${SORT_FIELDS.STORAGE_USED}-${SORT_ORDER.ASC}`}>Least storage</SelectItem>
        </SelectContent>
      </Select>
    </div>
  );
}
