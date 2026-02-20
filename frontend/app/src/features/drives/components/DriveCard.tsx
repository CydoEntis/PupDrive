import { useNavigate } from "@tanstack/react-router";
import {
  Folder,
  FileText,
  Users,
  HardDrive,
  MoreHorizontal,
  Pencil,
  Trash2,
  LogOut,
  Loader2,
} from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import type { DriveResponse } from "@/features/drives/types";
import { formatBytes, formatRelativeTime } from "@/features/drives/utils";
import { DRIVE_ROLES } from "@/lib/constants";

interface DriveCardProps {
  drive: DriveResponse;
  isProcessing: boolean;
  onEdit: (drive: DriveResponse) => void;
  onDelete: (drive: DriveResponse) => void;
  onLeave: (drive: DriveResponse) => void;
}

function getOwnerInitials(ownerName: string): string {
  const parts = ownerName.split(" ").filter(Boolean);
  if (parts.length >= 2) {
    return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
  }
  return ownerName.substring(0, 2).toUpperCase();
}

export function DriveCard({
  drive,
  isProcessing,
  onEdit,
  onDelete,
  onLeave,
}: DriveCardProps) {
  const navigate = useNavigate();
  const canEdit =
    drive.currentUserRole === DRIVE_ROLES.OWNER ||
    drive.currentUserRole === DRIVE_ROLES.MANAGER;
  const isOwner = drive.currentUserRole === DRIVE_ROLES.OWNER;

  return (
    <Card
      className={`cursor-pointer transition-colors hover:bg-muted/50 ${isProcessing ? "opacity-50" : ""}`}
      onClick={() =>
        navigate({ to: "/drives/$driveId", params: { driveId: drive.id } })
      }
    >
      <CardContent className="pt-6">
        <div className="flex items-start justify-between">
          <div className="flex items-center gap-3">
            <div
              className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg"
              style={{ backgroundColor: `${drive.color}20` }}
            >
              <Folder
                className="h-5 w-5"
                style={{ color: drive.color }}
                fill={drive.color}
              />
            </div>
            <div className="min-w-0">
              <h3 className="truncate text-sm font-semibold">{drive.name}</h3>
            </div>
          </div>
          <div onClick={(e) => e.stopPropagation()}>
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button
                  variant="ghost"
                  size="icon"
                  className="h-8 w-8 shrink-0"
                  disabled={isProcessing}
                >
                  {isProcessing ? (
                    <Loader2 className="h-4 w-4 animate-spin" />
                  ) : (
                    <MoreHorizontal className="h-4 w-4" />
                  )}
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end">
                {canEdit && (
                  <DropdownMenuItem onClick={() => onEdit(drive)}>
                    <Pencil className="mr-2 h-4 w-4" />
                    Edit
                  </DropdownMenuItem>
                )}
                <DropdownMenuSeparator />
                {isOwner ? (
                  <DropdownMenuItem
                    onClick={() => onDelete(drive)}
                    className="text-destructive"
                  >
                    <Trash2 className="mr-2 h-4 w-4" />
                    Delete
                  </DropdownMenuItem>
                ) : (
                  <DropdownMenuItem
                    onClick={() => onLeave(drive)}
                    className="text-destructive"
                  >
                    <LogOut className="mr-2 h-4 w-4" />
                    Leave
                  </DropdownMenuItem>
                )}
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </div>

        <div className="mt-4 grid grid-cols-3 gap-2 sm:gap-4 text-center">
          <div>
            <div className="flex items-center justify-center gap-1 text-muted-foreground">
              <FileText className="hidden sm:block h-3.5 w-3.5" />
              <span className="text-xs sm:text-sm font-medium text-foreground">
                {drive.fileCount ?? 0}
              </span>
            </div>
            <p className="text-xs text-muted-foreground">Files</p>
          </div>
          <div>
            <div className="flex items-center justify-center gap-1 text-muted-foreground">
              <Users className="hidden sm:block h-3.5 w-3.5" />
              <span className="text-xs sm:text-sm font-medium text-foreground">
                {drive.memberCount}
              </span>
            </div>
            <p className="text-xs text-muted-foreground">Members</p>
          </div>
          <div>
            <div className="flex items-center justify-center gap-1 text-muted-foreground">
              <HardDrive className="hidden sm:block h-3.5 w-3.5" />
              <span className="text-xs sm:text-sm font-medium text-foreground whitespace-nowrap">
                {formatBytes(drive.usedStorageBytes)}
              </span>
            </div>
            <p className="text-xs text-muted-foreground">Storage</p>
          </div>
        </div>

        <div className="mt-4 flex items-center justify-between border-t pt-4">
          <div className="flex items-center gap-2">
            <Avatar className="h-6 w-6">
              <AvatarFallback className="text-[10px]">
                {getOwnerInitials(drive.ownerName)}
              </AvatarFallback>
            </Avatar>
            <span className="truncate text-xs text-muted-foreground">
              {drive.ownerName}
            </span>
          </div>
          <span className="shrink-0 text-xs text-muted-foreground">
            {formatRelativeTime(drive.updatedAt)}
          </span>
        </div>
      </CardContent>
    </Card>
  );
}
