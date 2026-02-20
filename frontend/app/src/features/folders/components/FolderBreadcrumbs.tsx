import { Link } from "@tanstack/react-router";
import { useDroppable } from "@dnd-kit/core";
import { ChevronRight } from "lucide-react";
import type { BreadcrumbItem } from "@/features/folders/types";

interface FolderBreadcrumbsProps {
  driveId: string;
  breadcrumbs: BreadcrumbItem[];
  driveName: string;
  driveColor: string;
  rootFolderId?: string;
}

export function FolderBreadcrumbs({ driveId, breadcrumbs, driveName, driveColor, rootFolderId }: FolderBreadcrumbsProps) {
  return (
    <nav className="flex items-center gap-1 text-sm overflow-x-auto">
      <DroppableBreadcrumb id="breadcrumb-root" folderId={rootFolderId}>
        <Link
          to="/drives/$driveId"
          params={{ driveId }}
          className="flex items-center gap-1 text-muted-foreground hover:text-foreground transition-colors shrink-0"
        >
          <div className="h-3 w-3 rounded-full shrink-0" style={{ backgroundColor: driveColor }} />
          <span className="font-medium">{driveName}</span>
        </Link>
      </DroppableBreadcrumb>
      {breadcrumbs.map((crumb, index) => (
        <div key={crumb.id} className="flex items-center gap-1 shrink-0">
          <ChevronRight className="h-4 w-4 text-muted-foreground" />
          {index === breadcrumbs.length - 1 ? (
            <span className="font-medium text-foreground">{crumb.name}</span>
          ) : (
            <DroppableBreadcrumb id={`breadcrumb-${crumb.id}`} folderId={crumb.id}>
              <Link
                to="/drives/$driveId"
                params={{ driveId }}
                search={{ folderId: crumb.id }}
                className="text-muted-foreground hover:text-foreground transition-colors"
              >
                {crumb.name}
              </Link>
            </DroppableBreadcrumb>
          )}
        </div>
      ))}
    </nav>
  );
}

function DroppableBreadcrumb({
  id,
  folderId,
  children,
}: {
  id: string;
  folderId?: string;
  children: React.ReactNode;
}) {
  const { setNodeRef, isOver } = useDroppable({
    id,
    data: { type: "breadcrumb" as const, folderId },
    disabled: !folderId,
  });

  return (
    <div
      ref={setNodeRef}
      className={`rounded px-1 -mx-1 transition-colors ${isOver ? "bg-primary/10 ring-1 ring-primary/30" : ""}`}
    >
      {children}
    </div>
  );
}
