import { createFileRoute } from "@tanstack/react-router";
import { DriveMembersPage } from "@/features/members/components/DriveMembersPage";

export const Route = createFileRoute("/_authenticated/drives/$driveId/members")(
  {
    component: DriveMembersPage,
  },
);
