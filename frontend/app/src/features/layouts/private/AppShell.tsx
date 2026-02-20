import * as React from "react";
import { useState } from "react";
import { Link } from "@tanstack/react-router";
import { Plus } from "lucide-react";

import { NavMain } from "@/features/layouts/private/NavMain";
import { NavAdmin } from "@/features/layouts/private/NavAdmin";
import { PrivateNavFooter } from "@/features/layouts/private/NavFooter";
import { NavUser } from "@/features/layouts/private/NavUser";
import { NavStorage } from "@/features/layouts/private/NavStorage";
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarSeparator,
  useSidebar,
} from "@/components/ui/sidebar";
import { Button } from "@/components/ui/button";
import { nav } from "@/features/layouts/private/config";
import { AppLogo } from "@/components/AppLogo";
import { SidebarClose } from "@/components/SidebarClose";
import { UpsertDriveModal } from "@/features/drives/components/UpsertDriveModal";
import { useAuthStore } from "@/stores/auth.store";

export function PrivateAppShell({ ...props }: React.ComponentProps<typeof Sidebar>) {
  const { user } = useAuthStore();
  const { setOpenMobile } = useSidebar();
  const isAdmin = user?.roles.includes("Admin") ?? false;
  const [createDriveOpen, setCreateDriveOpen] = useState(false);

  return (
    <>
      <Sidebar variant="floating" {...props}>
        <SidebarHeader>
          <SidebarClose />
          <SidebarMenu>
            <SidebarMenuItem>
              <SidebarMenuButton size="lg" asChild>
                <Link to={nav.header.url} onClick={() => setOpenMobile(false)}>
                  <div className="flex items-center justify-center">
                    <AppLogo className="h-8 w-auto" />
                  </div>
                  <div className="grid flex-1 text-left text-sm leading-tight">
                    <span className="truncate font-medium">{nav.header.title}</span>
                  </div>
                </Link>
              </SidebarMenuButton>
            </SidebarMenuItem>
          </SidebarMenu>
          <div className="px-2 pt-1">
            <Button
              className="w-full"
              size="sm"
              onClick={() => setCreateDriveOpen(true)}
            >
              <Plus className="mr-2 h-4 w-4" />
              New Drive
            </Button>
          </div>
        </SidebarHeader>
        <SidebarContent>
          <NavMain items={nav.main} />
          {isAdmin && !user?.isDemoAccount && <NavAdmin items={nav.admin} />}
          <PrivateNavFooter className="mt-auto" />
          <SidebarSeparator />
          <NavStorage />
        </SidebarContent>
        <SidebarFooter>
          <NavUser />
        </SidebarFooter>
      </Sidebar>

      <UpsertDriveModal
        open={createDriveOpen}
        onClose={() => setCreateDriveOpen(false)}
        drive={null}
      />
    </>
  );
}
