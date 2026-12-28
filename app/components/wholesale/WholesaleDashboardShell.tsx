"use client";

import {
  ChevronRight,
  Heart,
  LayoutDashboard,
  Loader2,
  LockKeyhole,
  LogOut,
  MapPin,
  Menu,
  Package,
  Settings,
  ShoppingCart,
  Store,
  UserRound,
  X,
} from "lucide-react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useState } from "react";
import { toast } from "sonner";

const sidebarItems = [
  {
    label: "Dashboard",
    href: "/wholesale-user/dashboard",
    icon: LayoutDashboard,
  },
  {
    label: "My Orders",
    href: "/wholesale-user/orders",
    icon: ShoppingCart,
  },
  {
    label: "Wholesale Products",
    href: "/wholesale-user/products",
    icon: Package,
  },
  {
    label: "Wishlist",
    href: "/wholesale-user/wishlist",
    icon: Heart,
  },
  {
    label: "Address",
    href: "/wholesale-user/addresses",
    icon: MapPin,
  },
  {
    label: "Change Password",
    href: "/wholesale-user/change-password",
    icon: LockKeyhole,
  },
  {
    label: "Manage Profile",
    href: "/wholesale-user/profile",
    icon: Settings,
  },
];

export default function WholesaleDashboardShell({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const pathname = usePathname();
  const router = useRouter();

  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [isLoggingOut, setIsLoggingOut] = useState(false);

  // ============================================
  // ACTIVE ROUTE
  // ============================================

  const isActive = (href: string) => {
    return pathname === href || pathname.startsWith(`${href}/`);
  };

  // ============================================
  // CLOSE MOBILE MENU
  // ============================================

  const closeMobileMenu = () => {
    setMobileMenuOpen(false);
  };

  // ============================================
  // LOGOUT HANDLER
  // ============================================

  const handleLogout = async () => {
    if (isLoggingOut) return;

    try {
      setIsLoggingOut(true);
      setMobileMenuOpen(false);

      const response = await fetch("/api/auth/logout", {
        method: "POST",
        credentials: "include",
      });

      const result = await response.json().catch(() => null);

      if (!response.ok || !result?.success) {
        throw new Error(
          result?.message || `Logout failed (${response.status}).`,
        );
      }

      toast.success("Logged out successfully.");

      router.replace("/login");
      router.refresh();
    } catch (error) {
      console.error("WHOLESALE LOGOUT ERROR:", error);

      toast.error(
        error instanceof Error
          ? error.message
          : "Something went wrong. Please try again.",
      );

      setIsLoggingOut(false);
    }
  };

  return (
    <main className="min-h-screen bg-[var(--background)]">
      <div className="mx-auto max-w-[1600px] px-3 py-4 sm:px-5 lg:px-6">
        {/* Wholesale Dashboard Banner */}
        <div className="relative mb-6 h-[180px] overflow-hidden rounded-2xl bg-gradient-to-r from-emerald-500 via-teal-500 to-cyan-600 sm:h-[210px]">
          <div className="absolute -right-12 -top-24 h-72 w-72 rotate-45 rounded-[60px] border-[45px] border-white/10" />

          <div className="absolute right-32 top-20 h-40 w-40 rotate-45 rounded-[50px] bg-cyan-300/30" />

          <div className="absolute -bottom-32 right-20 h-64 w-64 rounded-full bg-emerald-300/30 blur-2xl" />

          <div className="relative z-10 flex h-full flex-col justify-center px-7 text-white sm:px-10">
            <div className="flex items-center gap-2 text-sm font-medium text-white/80">
              <Store size={17} />
              DotStore Wholesale
            </div>

            <h1 className="mt-2 text-3xl font-bold sm:text-4xl">
              Wholesale Portal
            </h1>

            <p className="mt-2 max-w-md text-sm text-white/85">
              Manage your wholesale orders, products and business account.
            </p>
          </div>
        </div>

        {/* Dashboard Layout */}
        <div className="grid grid-cols-1 gap-5 lg:grid-cols-[280px_minmax(0,1fr)] lg:gap-6">
          {/* ======================================
              DESKTOP SIDEBAR
          ====================================== */}

          <aside className="relative z-10 hidden lg:block">
            <div className="min-h-[650px] overflow-hidden rounded-2xl border border-[var(--border)] bg-[var(--surface)] shadow-lg">
              {/* Wholesale Profile */}
              <div className="bg-[#303030] px-6 py-5 text-white">
                <div className="flex items-center gap-3">
                  <div className="flex h-11 w-11 items-center justify-center rounded-full bg-white/15">
                    <UserRound size={23} />
                  </div>

                  <div className="min-w-0">
                    <h2 className="truncate text-base font-bold">
                      Wholesale Account
                    </h2>

                    <p className="truncate text-xs text-gray-300">
                      Business Partner
                    </p>
                  </div>
                </div>
              </div>

              {/* Navigation */}
              <nav className="space-y-1 p-3">
                {sidebarItems.map((item) => {
                  const Icon = item.icon;
                  const active = isActive(item.href);

                  return (
                    <Link
                      key={item.href}
                      href={item.href}
                      className={`group flex items-center justify-between rounded-lg px-3 py-3 text-sm font-medium transition-all ${
                        active
                          ? "bg-[#303030] text-white shadow-sm"
                          : "text-[var(--text-secondary)] hover:bg-[var(--primary-light)] hover:text-brand"
                      }`}
                    >
                      <span className="flex items-center gap-3">
                        <Icon size={20} strokeWidth={1.8} />
                        {item.label}
                      </span>

                      {active && <ChevronRight size={18} />}
                    </Link>
                  );
                })}
              </nav>

              {/* Logout */}
              <div className="border-t border-[var(--border)] p-3">
                <button
                  type="button"
                  onClick={handleLogout}
                  disabled={isLoggingOut}
                  className="flex w-full items-center gap-3 rounded-lg px-3 py-3 text-sm font-medium text-red-500 transition hover:bg-red-50 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  {isLoggingOut ? (
                    <Loader2 size={19} className="animate-spin" />
                  ) : (
                    <LogOut size={19} />
                  )}

                  {isLoggingOut ? "Logging out..." : "Logout"}
                </button>
              </div>
            </div>
          </aside>

          {/* ======================================
              MOBILE SIDEBAR
          ====================================== */}

          <div className="lg:hidden">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              aria-expanded={mobileMenuOpen}
              className="flex w-full items-center justify-between rounded-xl border border-[var(--border)] bg-[var(--surface)] px-4 py-3 text-sm font-semibold text-main shadow-sm"
            >
              <span className="flex items-center gap-2">
                {mobileMenuOpen ? <X size={19} /> : <Menu size={19} />}
                Wholesale Menu
              </span>

              <ChevronRight
                size={18}
                className={`transition-transform ${
                  mobileMenuOpen ? "rotate-90" : ""
                }`}
              />
            </button>

            {mobileMenuOpen && (
              <div className="mt-2 overflow-hidden rounded-xl border border-[var(--border)] bg-[var(--surface)] shadow-lg">
                {/* Mobile Profile */}
                <div className="flex items-center gap-3 bg-[#303030] px-5 py-4 text-white">
                  <div className="flex h-10 w-10 items-center justify-center rounded-full bg-white/15">
                    <UserRound size={21} />
                  </div>

                  <div>
                    <h3 className="text-sm font-bold">Wholesale Account</h3>

                    <p className="text-xs text-gray-300">Business Partner</p>
                  </div>
                </div>

                {/* Mobile Navigation */}
                <nav className="space-y-1 p-3">
                  {sidebarItems.map((item) => {
                    const Icon = item.icon;
                    const active = isActive(item.href);

                    return (
                      <Link
                        key={item.href}
                        href={item.href}
                        onClick={closeMobileMenu}
                        className={`flex items-center justify-between rounded-lg px-3 py-3 text-sm font-medium transition ${
                          active
                            ? "bg-[#303030] text-white"
                            : "text-[var(--text-secondary)] hover:bg-[var(--primary-light)] hover:text-brand"
                        }`}
                      >
                        <span className="flex items-center gap-3">
                          <Icon size={19} />
                          {item.label}
                        </span>

                        {active && <ChevronRight size={17} />}
                      </Link>
                    );
                  })}

                  {/* Mobile Logout */}
                  <button
                    type="button"
                    onClick={handleLogout}
                    disabled={isLoggingOut}
                    className="flex w-full items-center gap-3 rounded-lg px-3 py-3 text-sm font-medium text-red-500 transition hover:bg-red-50 disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    {isLoggingOut ? (
                      <Loader2 size={19} className="animate-spin" />
                    ) : (
                      <LogOut size={19} />
                    )}

                    {isLoggingOut ? "Logging out..." : "Logout"}
                  </button>
                </nav>
              </div>
            )}
          </div>

          {/* ======================================
              MAIN PAGE CONTENT
          ====================================== */}

          <section className="min-w-0">{children}</section>
        </div>
      </div>
    </main>
  );
}
