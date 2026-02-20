/*
 * Authenticated Layout Route - Protects all routes under /_authenticated/
 *
 * HOW IT WORKS:
 * - beforeLoad runs BEFORE the route renders. If the user isn't authenticated
 *   (checked via Zustand store), it redirects to /login with a ?redirect param
 *   so the user returns to their intended page after logging in.
 *
 * - The layout wraps authenticated pages in the app shell: sidebar + main content area.
 *   All child routes (dashboard, settings, admin, etc.) render inside <Outlet />.
 *
 * CUSTOMIZATION:
 * - To add pages that require auth, create files under routes/_authenticated/
 *   (e.g., routes/_authenticated/my-page.tsx)
 * - TanStack Router auto-discovers them and applies this auth guard
 *
 * See: https://tanstack.com/router/latest/docs/framework/react/guide/authenticated-routes
 */

import { createFileRoute, Outlet, redirect } from "@tanstack/react-router";
import { SidebarProvider, SidebarInset } from "@/components/ui/sidebar";
import { PrivateAppShell } from "@/features/layouts/private/AppShell";
import { SidebarOpen } from "@/components/SidebarOpen";
import { useAuthStore } from "@/stores/auth.store";
import { DemoBanner } from "@/features/demo/components/DemoBanner";

export const Route = createFileRoute("/_authenticated")({
  beforeLoad: async ({ location }) => {
    const { isAuthenticated } = useAuthStore.getState();
    if (!isAuthenticated) {
      throw redirect({
        to: "/login",
        search: { redirect: location.pathname },
      });
    }
  },
  component: AuthenticatedLayout,
});

function AuthenticatedLayout() {
  return (
    <SidebarProvider>
      <PrivateAppShell />
      <SidebarOpen />
      <SidebarInset>
        <DemoBanner />
        <Outlet />
      </SidebarInset>
    </SidebarProvider>
  );
}
