
"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";

import {
  LayoutDashboard,
  Package,
  FolderTree,
  ShoppingCart,
  Users,
  BriefcaseBusiness,
  TicketPercent,
  Star,
  MessageSquare,
  Settings,
  Search,
  Bell,
  Menu,
  X,
  ChevronDown,
  LogOut,
  Store,
  PanelLeftClose,
  PanelLeftOpen,
  Loader2,
} from "lucide-react";

import type { LucideIcon } from "lucide-react";
import { toast } from "sonner";

// ============================================
// NAVIGATION CONFIGURATION
// ============================================

type NavItem = {
  label: string;
  href: string;
  icon: LucideIcon;
};

type NavGroup = {
  title: string;
  items: NavItem[];
};

const navigationGroups: NavGroup[] = [
  {
    title: "OVERVIEW",
    items: [
      {
        label: "Dashboard",
        href: "/admin/dashboard",
        icon: LayoutDashboard,
      },
    ],
  },
  {
    title: "STORE MANAGEMENT",
    items: [
      {
        label: "Products",
        href: "/admin/products",
        icon: Package,
      },
      {
        label: "Categories",
        href: "/admin/categories",
        icon: FolderTree,
      },
      {
        label: "Orders",
        href: "/admin/orders",
        icon: ShoppingCart,
      },
      {
        label: "Customers",
        href: "/admin/customers",
        icon: Users,
      },
      {
        label: "Wholesale Orders",
        href: "/admin/wholesale-orders",
        icon: BriefcaseBusiness,
      },
    ],
  },
  {
    title: "MARKETING",
    items: [
      {
        label: "Coupons",
        href: "/admin/coupons",
        icon: TicketPercent,
      },
      {
        label: "Reviews",
        href: "/admin/reviews",
        icon: Star,
      },
    ],
  },
  {
    title: "COMMUNICATION",
    items: [
      {
        label: "Messages",
        href: "/admin/messages",
        icon: MessageSquare,
      },
    ],
  },
  {
    title: "SYSTEM",
    items: [
      {
        label: "Settings",
        href: "/admin/settings",
        icon: Settings,
      },
    ],
  },
];

// ============================================
// SIDEBAR CONTENT PROPS
// ============================================

type SidebarContentProps = {
  pathname: string;
  onNavigate?: () => void;
  onLogout: () => void;
  isLoggingOut: boolean;
};

// ============================================
// SIDEBAR CONTENT
// ============================================

function SidebarContent({
  pathname,
  onNavigate,
  onLogout,
  isLoggingOut,
}: SidebarContentProps) {
  const isActive = (href: string) => {
    return (
      pathname === href ||
      pathname.startsWith(`${href}/`) ||
      (href === "/admin/dashboard" && pathname === "/admin")
    );
  };

  return (
    <div className="flex h-full flex-col">

      {/* LOGO */}
      <div className="flex h-[72px] items-center gap-3 border-b border-[var(--border)] px-6">

        <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-brand text-white">
          <Store size={22} />
        </div>

        <div>
          <h2 className="text-lg font-bold text-main">
            DotStore
          </h2>

          <p className="text-xs text-secondary">
            Admin Panel
          </p>
        </div>

      </div>

      {/* NAVIGATION */}
      <div className="flex-1 space-y-7 overflow-y-auto px-4 py-6">

        {navigationGroups.map((group) => (
          <div key={group.title}>

            <p className="mb-3 px-3 text-[10px] font-bold tracking-[1.5px] text-[var(--text-muted)]">
              {group.title}
            </p>

            <div className="space-y-1">

              {group.items.map((item) => {
                const Icon = item.icon;
                const active = isActive(item.href);

                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    onClick={onNavigate}
                    className={`group flex items-center gap-3 rounded-xl px-3 py-3 text-sm transition-all duration-200 ${
                      active
                        ? "bg-brand-light font-semibold text-brand"
                        : "text-secondary hover:bg-[var(--surface-secondary)] hover:text-main"
                    }`}
                  >
                    <Icon
                      size={19}
                      strokeWidth={active ? 2.4 : 1.8}
                      className="shrink-0"
                    />

                    <span className="flex-1">
                      {item.label}
                    </span>

                    {active && (
                      <span className="h-1.5 w-1.5 rounded-full bg-brand" />
                    )}
                  </Link>
                );
              })}

            </div>
          </div>
        ))}

      </div>

      {/* VISIT STORE */}
      <div className="border-t border-[var(--border)] p-4">

        <Link
          href="/"
          onClick={onNavigate}
          className="flex items-center gap-3 rounded-xl px-3 py-3 text-sm text-secondary transition hover:bg-[var(--surface-secondary)] hover:text-main"
        >
          <Store size={19} />
          <span>Visit Store</span>
        </Link>

      </div>

      {/* ADMIN PROFILE */}
      <div className="border-t border-[var(--border)] p-4">

        <div className="flex items-center gap-3 rounded-xl p-2">

          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-brand-light font-bold text-brand">
            A
          </div>

          <div className="min-w-0 flex-1">

            <p className="truncate text-sm font-semibold text-main">
              Administrator
            </p>

            <p className="truncate text-xs text-secondary">
              Super Admin
            </p>

          </div>

          {/* LOGOUT BUTTON */}
          <button
            type="button"
            aria-label="Logout"
            title="Logout"
            disabled={isLoggingOut}
            onClick={onLogout}
            className="rounded-lg p-2 text-secondary transition hover:bg-red-50 hover:text-red-500 disabled:cursor-not-allowed disabled:opacity-50"
          >
            {isLoggingOut ? (
              <Loader2 size={18} className="animate-spin" />
            ) : (
              <LogOut size={18} />
            )}
          </button>

        </div>

      </div>

    </div>
  );
}

// ============================================
// ADMIN DASHBOARD SHELL
// ============================================

export default function AdminDashboardShell({
  children,
}: {
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const router = useRouter();

  // Mobile Sidebar
  const [isMobileSidebarOpen, setIsMobileSidebarOpen] =
    useState(false);

  // Desktop Sidebar
  const [isSidebarCollapsed, setIsSidebarCollapsed] =
    useState(false);

  // Logout Loading
  const [isLoggingOut, setIsLoggingOut] =
    useState(false);

  // ============================================
  // LOGOUT HANDLER
  // ============================================

  const handleLogout = async () => {
    if (isLoggingOut) return;

    try {
      setIsLoggingOut(true);
      setIsMobileSidebarOpen(false);

      const response = await fetch("/api/auth/logout", {
        method: "POST",
        credentials: "include",
      });

      const result = await response.json().catch(() => null);

      if (!response.ok || !result?.success) {
        throw new Error(
          result?.message || `Logout failed (${response.status}).`
        );
      }

      toast.success("Logged out successfully.");

      router.replace("/login");
      router.refresh();

    } catch (error) {
      console.error("ADMIN LOGOUT ERROR:", error);

      toast.error(
        error instanceof Error
          ? error.message
          : "Logout failed."
      );

      setIsLoggingOut(false);
    }
  };

  // ============================================
  // ACTIVE NAVIGATION
  // ============================================

  const isActive = (href: string) => {
    return (
      pathname === href ||
      pathname.startsWith(`${href}/`) ||
      (href === "/admin/dashboard" && pathname === "/admin")
    );
  };

  return (
    <div className="min-h-screen bg-[var(--background)]">

      {/* ========================================
          DESKTOP SIDEBAR
      ======================================== */}

      <aside
        className={`fixed inset-y-0 left-0 z-40 hidden border-r border-[var(--border)] bg-[var(--surface)] transition-all duration-300 lg:block ${
          isSidebarCollapsed ? "w-[80px]" : "w-[270px]"
        }`}
      >

        {/* COLLAPSED SIDEBAR */}
        {isSidebarCollapsed ? (

          <div className="flex h-full flex-col">

            {/* LOGO */}
            <div className="flex h-[72px] items-center justify-center border-b border-[var(--border)]">

              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-brand text-white">
                <Store size={22} />
              </div>

            </div>

            {/* NAVIGATION ICONS */}
            <div className="flex-1 overflow-y-auto px-3 py-6">

              {navigationGroups.map((group) => (

                <div
                  key={group.title}
                  className="mb-6 space-y-2"
                >

                  {group.items.map((item) => {
                    const Icon = item.icon;
                    const active = isActive(item.href);

                    return (
                      <Link
                        key={item.href}
                        href={item.href}
                        title={item.label}
                        className={`flex h-11 w-full items-center justify-center rounded-xl transition ${
                          active
                            ? "bg-brand-light text-brand"
                            : "text-secondary hover:bg-[var(--surface-secondary)]"
                        }`}
                      >
                        <Icon size={20} />
                      </Link>
                    );
                  })}

                </div>

              ))}

            </div>

            {/* COLLAPSED LOGOUT */}
            <div className="border-t border-[var(--border)] p-3">

              <button
                type="button"
                onClick={handleLogout}
                disabled={isLoggingOut}
                title="Logout"
                aria-label="Logout"
                className="flex h-11 w-full items-center justify-center rounded-xl text-secondary transition hover:bg-red-50 hover:text-red-500 disabled:opacity-50"
              >
                {isLoggingOut ? (
                  <Loader2 size={20} className="animate-spin" />
                ) : (
                  <LogOut size={20} />
                )}
              </button>

            </div>

            {/* EXPAND SIDEBAR */}
            <div className="border-t border-[var(--border)] p-3">

              <button
                type="button"
                onClick={() => setIsSidebarCollapsed(false)}
                className="flex h-11 w-full items-center justify-center rounded-xl text-secondary hover:bg-[var(--surface-secondary)]"
                aria-label="Expand sidebar"
              >
                <PanelLeftOpen size={20} />
              </button>

            </div>

          </div>

        ) : (

          /* EXPANDED SIDEBAR */

          <div className="relative h-full">

            <SidebarContent
              pathname={pathname}
              onLogout={handleLogout}
              isLoggingOut={isLoggingOut}
            />

            {/* COLLAPSE BUTTON */}
            <button
              type="button"
              onClick={() => setIsSidebarCollapsed(true)}
              aria-label="Collapse sidebar"
              className="absolute right-3 top-6 rounded-lg p-2 text-secondary hover:bg-[var(--surface-secondary)]"
            >
              <PanelLeftClose size={18} />
            </button>

          </div>

        )}

      </aside>

      {/* ========================================
          MAIN CONTENT WRAPPER
      ======================================== */}

      <div
        className={`min-h-screen transition-all duration-300 ${
          isSidebarCollapsed
            ? "lg:ml-[80px]"
            : "lg:ml-[270px]"
        }`}
      >

        {/* ======================================
            TOP HEADER
        ====================================== */}

        <header className="sticky top-0 z-30 flex h-[72px] items-center justify-between border-b border-[var(--border)] bg-[var(--surface)]/95 px-4 backdrop-blur-md sm:px-6 lg:px-8">

          {/* HEADER LEFT */}
          <div className="flex items-center gap-3">

            {/* MOBILE MENU */}
            <button
              type="button"
              onClick={() => setIsMobileSidebarOpen(true)}
              aria-label="Open sidebar"
              className="rounded-xl p-2 text-secondary hover:bg-[var(--surface-secondary)] lg:hidden"
            >
              <Menu size={22} />
            </button>

            {/* PAGE TITLE */}
            <div>
              <h1 className="text-base font-bold text-main sm:text-lg">
                Admin Dashboard
              </h1>

              <p className="hidden text-xs text-secondary sm:block">
                Manage your store from here
              </p>
            </div>

          </div>

          {/* HEADER ACTIONS */}
          <div className="flex items-center gap-2 sm:gap-4">

            {/* SEARCH */}
            <button
              type="button"
              aria-label="Search"
              className="hidden rounded-xl p-2.5 text-secondary transition hover:bg-[var(--surface-secondary)] sm:block"
            >
              <Search size={20} />
            </button>

            {/* NOTIFICATIONS */}
            <button
              type="button"
              aria-label="Notifications"
              className="relative rounded-xl p-2.5 text-secondary transition hover:bg-[var(--surface-secondary)]"
            >
              <Bell size={20} />

              <span className="absolute right-2 top-2 h-2 w-2 rounded-full border-2 border-[var(--surface)] bg-red-500" />
            </button>

            {/* PROFILE */}
            <div className="hidden items-center gap-2 border-l border-[var(--border)] pl-4 sm:flex">

              <div className="flex h-9 w-9 items-center justify-center rounded-full bg-brand-light text-sm font-bold text-brand">
                A
              </div>

              <div className="hidden md:block">
                <p className="text-sm font-semibold text-main">
                  Admin
                </p>

                <p className="text-xs text-secondary">
                  Super Admin
                </p>
              </div>

              <ChevronDown
                size={16}
                className="text-secondary"
              />

            </div>

            {/* HEADER LOGOUT */}
            <button
              type="button"
              onClick={handleLogout}
              disabled={isLoggingOut}
              aria-label="Logout"
              title="Logout"
              className="rounded-xl p-2.5 text-secondary transition hover:bg-red-50 hover:text-red-500 disabled:opacity-50"
            >
              {isLoggingOut ? (
                <Loader2 size={20} className="animate-spin" />
              ) : (
                <LogOut size={20} />
              )}
            </button>

          </div>

        </header>

        {/* ======================================
            PAGE CONTENT
        ====================================== */}

        <main className="min-h-[calc(100vh-72px)] p-4 sm:p-6 lg:p-8">
          {children}
        </main>

      </div>

      {/* ========================================
          MOBILE SIDEBAR OVERLAY
      ======================================== */}

      {isMobileSidebarOpen && (

        <div
          className="fixed inset-0 z-50 lg:hidden"
          role="presentation"
        >

          {/* BACKDROP */}
          <button
            type="button"
            aria-label="Close sidebar"
            onClick={() => setIsMobileSidebarOpen(false)}
            className="absolute inset-0 bg-black/50 backdrop-blur-[2px]"
          />

          {/* MOBILE DRAWER */}
          <aside className="absolute inset-y-0 left-0 flex w-[280px] max-w-[85vw] flex-col border-r border-[var(--border)] bg-[var(--surface)] shadow-2xl">

            <div className="flex h-full items-center justify-between pr-4">

              <div className="h-full flex-1">

                <SidebarContent
                  pathname={pathname}
                  onNavigate={() =>
                    setIsMobileSidebarOpen(false)
                  }
                  onLogout={handleLogout}
                  isLoggingOut={isLoggingOut}
                />

              </div>

              {/* CLOSE BUTTON */}
              <button
                type="button"
                onClick={() => setIsMobileSidebarOpen(false)}
                aria-label="Close sidebar"
                className="absolute right-3 top-5 z-10 rounded-lg p-2 text-secondary hover:bg-[var(--surface-secondary)]"
              >
                <X size={20} />
              </button>

            </div>

          </aside>

        </div>

      )}

    </div>
  );
}
