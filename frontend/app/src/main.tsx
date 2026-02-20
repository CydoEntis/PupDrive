/*
 * PupDrive Frontend - Application Entry Point
 *
 * This file bootstraps the React app with the following providers (outside-in):
 *
 * 1. StrictMode        - React development checks (double-renders, deprecated API warnings)
 * 2. TanStackQuery     - Server state management (caching, refetching, mutations)
 * 3. ThemeProvider      - Dark/light theme with localStorage persistence
 * 4. ErrorBoundary      - Catches unhandled React errors and shows a fallback UI
 * 5. RouterProvider     - TanStack Router for file-based routing with auth guards
 *
 * CUSTOMIZATION:
 * - Change the default theme on line 40 ("dark" or "light")
 * - Router options below control preloading and scroll behavior
 * - The route tree is auto-generated from the routes/ directory (routeTree.gen.ts)
 */

import { StrictMode } from "react";
import ReactDOM from "react-dom/client";
import { RouterProvider, createRouter } from "@tanstack/react-router";

import * as TanStackQueryProvider from "./integrations/tanstack-query/root-provider.tsx";
import { routeTree } from "./routeTree.gen";
import { ErrorBoundary } from "./components/ErrorBoundary";
import { NotFoundPage } from "./components/NotFoundPage";

import "./styles.css";
import reportWebVitals from "./reportWebVitals.ts";
import { ThemeProvider } from "./features/theme/ThemeProvider.tsx";

// TanStack Router configuration
// See: https://tanstack.com/router/latest/docs/framework/react/guide/router-creation
const TanStackQueryProviderContext = TanStackQueryProvider.getContext();
const router = createRouter({
  routeTree,
  context: {
    ...TanStackQueryProviderContext,
  },
  defaultPreload: "intent",           // Preload routes when user hovers over links
  scrollRestoration: true,            // Restore scroll position on back/forward navigation
  defaultStructuralSharing: true,     // Optimize re-renders for route data
  defaultPreloadStaleTime: 0,         // Always preload fresh data
  defaultNotFoundComponent: NotFoundPage,
});

// Type-safe router registration for useNavigate, Link, etc.
declare module "@tanstack/react-router" {
  interface Register {
    router: typeof router;
  }
}

const rootElement = document.getElementById("app");
if (rootElement && !rootElement.innerHTML) {
  const root = ReactDOM.createRoot(rootElement);
  root.render(
    <StrictMode>
      <TanStackQueryProvider.Provider {...TanStackQueryProviderContext}>
        <ThemeProvider defaultTheme="dark">
          <ErrorBoundary>
            <RouterProvider router={router} />
          </ErrorBoundary>
        </ThemeProvider>
      </TanStackQueryProvider.Provider>
    </StrictMode>
  );
}

reportWebVitals();
