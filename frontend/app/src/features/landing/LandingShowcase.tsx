import { Link } from "@tanstack/react-router";
import {
  Lock,
  Globe,
  Zap,
  BarChart3,
  Code2,
  Shield,
  ArrowRight,
  CheckCircle,
} from "lucide-react";
import { useState } from "react";
import { AuthHeader } from "@/features/layouts/public/AuthHeader";
import { AuthFooter } from "@/features/layouts/public/AuthFooter";
import { Button } from "@/components/ui/button";
import { DemoButton } from "@/features/demo/components/DemoButton";
import type { LucideIcon } from "lucide-react";

// CUSTOMIZE: Update these for your app
const APP_NAME = "Your App";
const APP_BADGE = "Lorem ipsum dolor sit";

const SHOWCASE_FEATURES = [
  {
    title: "Lorem Ipsum Dolor",
    description:
      "Lorem ipsum dolor sit amet, consectetur adipiscing elit. Sed do eiusmod tempor incididunt ut labore et dolore magna aliqua. Ut enim ad minim veniam.",
    bullets: [
      "Lorem ipsum dolor sit amet",
      "Consectetur adipiscing elit",
    ],
    reversed: false,
  },
  {
    title: "Sit Amet Consectetur",
    description:
      "Duis aute irure dolor in reprehenderit in voluptate velit esse cillum dolore eu fugiat nulla pariatur. Excepteur sint occaecat cupidatat non proident.",
    bullets: [
      "Sed do eiusmod tempor",
      "Ut labore et dolore magna",
    ],
    reversed: true,
  },
];

const TABS = ["Lorem", "Ipsum", "Dolor", "Sit Amet"];

const SCALE_FEATURES: { icon: LucideIcon; title: string; description: string }[] = [
  {
    icon: Lock,
    title: "Lorem Ipsum",
    description:
      "Lorem ipsum dolor sit amet, consectetur adipiscing elit. Sed do eiusmod tempor incididunt.",
  },
  {
    icon: Globe,
    title: "Dolor Sit Amet",
    description:
      "Ut enim ad minim veniam, quis nostrud exercitation ullamco laboris nisi ut aliquip.",
  },
  {
    icon: Zap,
    title: "Consectetur Elit",
    description:
      "Duis aute irure dolor in reprehenderit in voluptate velit esse cillum dolore eu fugiat.",
  },
  {
    icon: Code2,
    title: "Adipiscing Tempor",
    description:
      "Excepteur sint occaecat cupidatat non proident, sunt in culpa qui officia deserunt mollit.",
  },
  {
    icon: BarChart3,
    title: "Incididunt Labore",
    description:
      "Nemo enim ipsam voluptatem quia voluptas sit aspernatur aut odit aut fugit sed quia.",
  },
  {
    icon: Shield,
    title: "Magna Aliqua",
    description:
      "Neque porro quisquam est, qui dolorem ipsum quia dolor sit amet consectetur adipisci velit.",
  },
];

export function LandingShowcase() {
  const [activeTab, setActiveTab] = useState(0);

  return (
    <div className="min-h-screen flex flex-col">
      <AuthHeader />

      <main className="flex-1">
        {/* Top gradient */}
        <div className="absolute inset-x-0 top-16 h-64 bg-linear-to-b from-primary/5 to-transparent pointer-events-none" />

        {/* Hero */}
        <section className="relative pt-32 sm:pt-48 pb-16 sm:pb-24 px-6">
          <div className="max-w-4xl mx-auto text-left sm:text-center">
            <span className="inline-flex items-center rounded-full border border-primary/30 bg-primary/10 px-4 py-1.5 text-sm font-medium text-primary mb-6 sm:mb-8">
              {APP_BADGE}
            </span>

            <h1 className="text-3xl sm:text-4xl md:text-6xl font-bold tracking-tight mb-4 sm:mb-6 leading-tight">
              Lorem ipsum dolor sit{" "}
              <span className="text-primary">amet consectetur.</span>
            </h1>

            <p className="text-base sm:text-lg md:text-xl text-muted-foreground mb-8 sm:mb-12 max-w-2xl sm:mx-auto leading-relaxed">
              Lorem ipsum dolor sit amet, consectetur adipiscing elit. Sed do eiusmod tempor incididunt ut labore et dolore magna aliqua.
            </p>

            <div className="flex flex-col sm:flex-row items-stretch sm:items-center sm:justify-center gap-3 sm:gap-4">
              <Button size="lg" className="text-sm sm:text-base sm:px-8 sm:py-6" asChild>
                <Link to="/register">
                  Get Started
                  <ArrowRight className="ml-2 h-5 w-5" />
                </Link>
              </Button>
              <DemoButton className="text-sm sm:text-base sm:px-8 sm:py-6" />
            </div>
          </div>
        </section>

        {/* Dashboard Screenshot */}
        <section className="px-6 pb-16 sm:pb-24">
          <div className="max-w-5xl mx-auto">
            <div className="rounded-xl border bg-card shadow-2xl overflow-hidden">
              <div className="flex items-center gap-2 px-4 py-3 border-b bg-muted/50">
                <div className="h-3 w-3 rounded-full bg-destructive/60" />
                <div className="h-3 w-3 rounded-full bg-amber-500/60" />
                <div className="h-3 w-3 rounded-full bg-emerald-500/60" />
              </div>
              <div className="aspect-video bg-muted/30 flex items-center justify-center">
                <p className="text-muted-foreground text-sm">Your dashboard screenshot here</p>
              </div>
            </div>
          </div>
        </section>

        {/* Alternating Feature Rows */}
        <section className="py-16 sm:py-32 px-6">
          <div className="max-w-6xl mx-auto space-y-20 sm:space-y-32">
            {SHOWCASE_FEATURES.map((feature) => (
              <div
                key={feature.title}
                className={`flex flex-col gap-8 sm:gap-12 items-center ${
                  feature.reversed ? "md:flex-row-reverse" : "md:flex-row"
                }`}
              >
                {/* Image placeholder */}
                <div className="w-full md:w-1/2">
                  <div className="rounded-xl border bg-card overflow-hidden shadow-lg aspect-4/3 flex items-center justify-center transition-colors hover:border-primary">
                    <p className="text-muted-foreground text-sm">Feature image</p>
                  </div>
                </div>

                {/* Text */}
                <div className="w-full md:w-1/2">
                  <h3 className="text-2xl sm:text-3xl font-bold mb-4">{feature.title}</h3>
                  <p className="text-base sm:text-lg text-muted-foreground leading-relaxed mb-6">
                    {feature.description}
                  </p>
                  {feature.bullets.length > 0 && (
                    <ul className="space-y-3">
                      {feature.bullets.map((bullet) => (
                        <li key={bullet} className="flex items-center gap-3">
                          <CheckCircle className="h-5 w-5 text-primary shrink-0" />
                          <span className="text-sm sm:text-base text-muted-foreground">{bullet}</span>
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* Tabbed Showcase */}
        <section className="py-16 sm:py-32 px-6 bg-muted/30">
          <div className="max-w-5xl mx-auto">
            <div className="text-left sm:text-center mb-10 sm:mb-16">
              <h2 className="text-3xl md:text-5xl font-bold mb-4 sm:mb-6">
                Lorem ipsum, dolor sit amet
              </h2>
            </div>

            <div className="flex flex-wrap justify-center gap-2 mb-8 sm:mb-12">
              {TABS.map((tab, i) => (
                <button
                  key={tab}
                  onClick={() => setActiveTab(i)}
                  className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors cursor-pointer ${
                    activeTab === i
                      ? "bg-primary text-primary-foreground"
                      : "bg-muted text-muted-foreground hover:text-foreground"
                  }`}
                >
                  {tab}
                </button>
              ))}
            </div>

            <div className="rounded-xl border bg-card overflow-hidden shadow-lg transition-colors hover:border-primary">
              <div className="aspect-video flex items-center justify-center">
                <p className="text-muted-foreground text-sm">
                  {TABS[activeTab]} view screenshot
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* Feature Grid */}
        <section id="features" className="py-16 sm:py-32 px-6">
          <div className="max-w-6xl mx-auto">
            <div className="text-left sm:text-center mb-10 sm:mb-20">
              <h2 className="text-3xl md:text-5xl font-bold mb-4 sm:mb-6">
                Lorem ipsum dolor sit
              </h2>
              <p className="text-base sm:text-lg text-muted-foreground max-w-2xl sm:mx-auto">
                Lorem ipsum dolor sit amet, consectetur adipiscing elit.
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-8">
              {SCALE_FEATURES.map((feature) => (
                <div
                  key={feature.title}
                  className="rounded-xl border bg-card p-6 sm:p-8 transition-colors hover:border-primary"
                >
                  <div className="h-10 w-10 sm:h-12 sm:w-12 rounded-lg bg-primary/10 flex items-center justify-center mb-4 sm:mb-6">
                    <feature.icon className="h-5 w-5 sm:h-6 sm:w-6 text-primary" />
                  </div>
                  <h3 className="text-lg sm:text-xl font-semibold mb-2 sm:mb-3">
                    {feature.title}
                  </h3>
                  <p className="text-sm sm:text-base text-muted-foreground leading-relaxed">
                    {feature.description}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* CTA */}
        <section className="py-16 sm:py-24 px-6">
          <div className="max-w-5xl mx-auto rounded-2xl bg-muted border shadow-lg relative overflow-hidden px-6 py-12 sm:px-16 sm:py-20 text-center">
            <div className="absolute inset-0 bg-linear-to-tl from-primary/20 to-transparent pointer-events-none rounded-2xl" />
            <div className="relative">
              <h2 className="text-2xl sm:text-3xl md:text-4xl font-bold mb-4 sm:mb-6">
                Lorem ipsum dolor sit amet?
              </h2>
              <p className="text-base sm:text-lg text-muted-foreground mb-8 sm:mb-10 max-w-xl mx-auto">
                Lorem ipsum dolor sit amet, consectetur adipiscing elit. Sed do eiusmod tempor.
              </p>

              <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-center gap-3 sm:gap-4">
                <Button size="lg" className="text-sm sm:text-base sm:px-8 sm:py-6" asChild>
                  <Link to="/register">
                    Get Started
                    <ArrowRight className="ml-2 h-5 w-5" />
                  </Link>
                </Button>
                <DemoButton className="text-sm sm:text-base sm:px-8 sm:py-6" />
              </div>

              <div className="flex flex-col sm:flex-row items-center justify-center gap-4 sm:gap-6 mt-6 text-sm text-muted-foreground">
                <span className="flex items-center gap-2">
                  <CheckCircle className="h-4 w-4 text-primary" />
                  Lorem ipsum dolor
                </span>
                <span className="flex items-center gap-2">
                  <CheckCircle className="h-4 w-4 text-primary" />
                  Sit amet consectetur
                </span>
              </div>
            </div>
          </div>
        </section>
      </main>

      <AuthFooter />
    </div>
  );
}
