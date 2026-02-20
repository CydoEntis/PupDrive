import { Link, useRouterState } from "@tanstack/react-router";
import { Button } from "@/components/ui/button";
import { AppLogo } from "@/components/AppLogo";
import { Moon, Sun } from "lucide-react";
import { useTheme } from "@/features/theme/ThemeProvider";

// CUSTOMIZE: Update these for your app
const APP_NAME = "Your App";
const NAV_LINKS = [
  { label: "Features", href: "#features" },
];

export function AuthHeader() {
  const { theme, setTheme } = useTheme();
  const pathname = useRouterState({ select: (s) => s.location.pathname });

  const toggleTheme = () => {
    setTheme(theme === "light" ? "dark" : "light");
  };

  const isLandingPage = pathname === "/" || pathname.startsWith("/landing");

  return (
    <header className="fixed top-0 left-0 right-0 z-50 px-6 py-4 bg-background/80 backdrop-blur-sm border-b">
      <div className="max-w-7xl mx-auto flex items-center justify-between">
        <Link to="/" className="flex items-center gap-2">
          <AppLogo className="h-10 w-auto" />
          <span className="text-lg font-semibold hidden sm:inline">{APP_NAME}</span>
        </Link>

        {isLandingPage && (
          <nav className="hidden md:flex items-center gap-1">
            {NAV_LINKS.map((link) => (
              <a
                key={link.href}
                href={link.href}
                className="px-3 py-2 text-sm text-muted-foreground hover:text-foreground transition-colors"
              >
                {link.label}
              </a>
            ))}
          </nav>
        )}

        <div className="flex items-center gap-2">
          <Button
            variant="ghost"
            size="icon"
            onClick={toggleTheme}
            aria-label="Toggle theme"
          >
            {theme === "light" ? (
              <Moon className="h-5 w-5" />
            ) : (
              <Sun className="h-5 w-5" />
            )}
          </Button>

          <Button variant="ghost" size="sm" asChild>
            <Link to="/login">Sign In</Link>
          </Button>
          <Button size="sm" asChild>
            <Link to="/register">Get Started</Link>
          </Button>
        </div>
      </div>
    </header>
  );
}
