"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  LayoutDashboard,
  Server,
  Search,
  FileText,
  Settings,
} from "lucide-react";

const navItems = [
  { name: "Dashboard", icon: LayoutDashboard, path: "/dashboard" },
  { name: "Assets", icon: Server, path: "/dashboard/assets" },
  { name: "Scans", icon: Search, path: "/dashboard/scans" },
  { name: "Findings", icon: FileText, path: "/dashboard/findings" },
  { name: "Settings", icon: Settings, path: "/dashboard/settings" },
];

export default function Sidebar() {
  const pathname = usePathname();

  return (
    <aside className="fixed left-0 top-0 h-screen w-60 bg-white dark:bg-[#0f1115] border-r border-gray-200 dark:border-gray-800 flex flex-col">
      {/* Logo / Title */}
      <div className="px-6 py-6 text-2xl font-extrabold text-blue-600 dark:text-blue-400 tracking-tight select-none">
        ExposureLite
      </div>

      {/* Navigation */}
      <nav className="flex-1 px-4 space-y-1 mt-2">
        {navItems.map(({ name, icon: Icon, path }) => {
          const active = pathname === path || pathname.startsWith(`${path}/`);
          return (
            <Link
              key={path}
              href={path}
              className={`group flex items-center gap-3 px-4 py-2.5 rounded-lg text-sm font-medium transition-all duration-150
                ${
                  active
                    ? "bg-blue-600 text-white shadow-sm"
                    : "text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-[#1b1f27] hover:text-blue-600 dark:hover:text-blue-400"
                }`}
            >
              <Icon
                className={`w-5 h-5 transition-colors ${
                  active
                    ? "text-white"
                    : "text-gray-500 group-hover:text-blue-600 dark:group-hover:text-blue-400"
                }`}
              />
              <span>{name}</span>
            </Link>
          );
        })}
      </nav>

      {/* Footer */}
      <footer className="p-4 text-xs text-gray-500 border-t border-gray-200 dark:border-gray-800 select-none">
        © {new Date().getFullYear()} ExposureLite
      </footer>
    </aside>
  );
}
