import { LayoutDashboard, HardDrive, Trash2, Users } from "lucide-react";
import type { LucideIcon } from "lucide-react";

export interface NavItem {
  title: string;
  url: string;
  icon?: LucideIcon;
  isActive?: boolean;
  items?: {
    title: string;
    url: string;
  }[];
}

export interface NavConfig {
  header: {
    title: string;
    logo: string;
    url: string;
  };
  main: NavItem[];
  admin: NavItem[];
  footer: NavItem[];
}

export const nav: NavConfig = {
  header: {
    title: "PupDrive",
    logo: "🐾",
    url: "/drives",
  },

  main: [
    {
      title: "Dashboard",
      url: "/dashboard",
      icon: LayoutDashboard,
    },
    {
      title: "Drives",
      url: "/drives",
      icon: HardDrive,
    },
    {
      title: "Trash",
      url: "/trash",
      icon: Trash2,
    },
  ],

  admin: [
    {
      title: "Users",
      url: "/admin/users",
      icon: Users,
    },
  ],

  footer: [],
};
