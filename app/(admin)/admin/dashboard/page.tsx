
"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import {
  DollarSign,
  ShoppingCart,
  Users,
  Package,
  TrendingUp,
  ArrowUpRight,
  ArrowRight,
  Clock,
  Plus,
  Eye,
} from "lucide-react";

const stats = [
  {
    title: "Total Revenue",
    value: "৳0",
    change: "Sales overview",
    icon: DollarSign,
    gradient: "from-blue-500 to-indigo-600",
  },
  {
    title: "Total Orders",
    value: "0",
    change: "All orders",
    icon: ShoppingCart,
    gradient: "from-violet-500 to-purple-600",
  },
  {
    title: "Total Customers",
    value: "0",
    change: "Registered users",
    icon: Users,
    gradient: "from-emerald-500 to-teal-600",
  },
  {
    title: "Total Products",
    value: "0",
    change: "Active products",
    icon: Package,
    gradient: "from-orange-400 to-red-500",
  },
];

const quickActions = [
  {
    title: "Add Product",
    description: "Create a new product",
    href: "/admin/products/create",
    icon: Plus,
  },
  {
    title: "Manage Orders",
    description: "View customer orders",
    href: "/admin/orders",
    icon: ShoppingCart,
  },
  {
    title: "Manage Customers",
    description: "View registered customers",
    href: "/admin/customers",
    icon: Users,
  },
];

const containerVariants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: { staggerChildren: 0.08 },
  },
};

const itemVariants = {
  hidden: { opacity: 0, y: 15 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.35 },
  },
};

export default function AdminDashboardPage() {
  return (
    <motion.div
      variants={containerVariants}
      initial="hidden"
      animate="visible"
      className="space-y-7"
    >
      {/* Page Heading */}
      <motion.div
        variants={itemVariants}
        className="flex flex-wrap items-center justify-between gap-4"
      >
        <div>
          <h1 className="text-2xl font-bold text-main sm:text-3xl">
            Dashboard Overview
          </h1>
          <p className="mt-1 text-sm text-secondary">
            Welcome back! Here is what&apos;s happening with your store.
          </p>
        </div>

        <Link
          href="/admin/products/create"
          className="inline-flex items-center gap-2 rounded-xl bg-brand px-4 py-2.5 text-sm font-semibold text-white shadow-brand-button transition hover:bg-brand-hover"
        >
          <Plus size={18} />
          Add Product
        </Link>
      </motion.div>

      {/* Statistics */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {stats.map((stat) => {
          const Icon = stat.icon;

          return (
            <motion.div
              key={stat.title}
              variants={itemVariants}
              className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-5 transition hover:-translate-y-1 hover:shadow-lg"
            >
              <div className="flex items-center justify-between">
                <div className={`flex h-12 w-12 items-center justify-center rounded-xl bg-gradient-to-br ${stat.gradient} text-white shadow-md`}>
                  <Icon size={23} />
                </div>

                <ArrowUpRight size={19} className="text-[var(--text-muted)]" />
              </div>

              <h3 className="mt-5 text-2xl font-bold text-main">
                {stat.value}
              </h3>

              <p className="mt-1 text-sm font-semibold text-secondary">
                {stat.title}
              </p>

              <p className="mt-1 text-xs text-[var(--text-muted)]">
                {stat.change}
              </p>
            </motion.div>
          );
        })}
      </div>

      {/* Revenue Overview */}
      <motion.section
        variants={itemVariants}
        className="overflow-hidden rounded-2xl border border-[var(--border)] bg-[var(--surface)]"
      >
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[var(--border)] p-5">
          <div>
            <h2 className="text-lg font-bold text-main">
              Revenue Overview
            </h2>
            <p className="mt-1 text-xs text-secondary">
              Your store revenue summary
            </p>
          </div>

          <select
            className="input-brand rounded-lg px-3 py-2 text-sm outline-none"
            defaultValue="30"
          >
            <option value="7">Last 7 days</option>
            <option value="30">Last 30 days</option>
            <option value="90">Last 90 days</option>
          </select>
        </div>

        <div className="flex min-h-[230px] flex-col items-center justify-center p-6 text-center">
          <div className="flex h-14 w-14 items-center justify-center rounded-full bg-brand-light text-brand">
            <TrendingUp size={27} />
          </div>

          <h3 className="mt-4 font-semibold text-main">
            Revenue analytics coming soon
          </h3>

          <p className="mt-1 max-w-sm text-sm text-secondary">
            Connect your order data to display daily, weekly and monthly revenue.
          </p>
        </div>
      </motion.section>

      {/* Recent Orders */}
      <motion.section
        variants={itemVariants}
        className="overflow-hidden rounded-2xl border border-[var(--border)] bg-[var(--surface)]"
      >
        <div className="flex items-center justify-between gap-3 border-b border-[var(--border)] p-5">
          <div>
            <h2 className="text-lg font-bold text-main">Recent Orders</h2>
            <p className="mt-1 text-xs text-secondary">
              Latest customer orders
            </p>
          </div>

          <Link
            href="/admin/orders"
            className="flex items-center gap-1 text-sm font-semibold text-brand hover:underline"
          >
            View All <ArrowRight size={16} />
          </Link>
        </div>

        <div className="flex min-h-[150px] flex-col items-center justify-center p-6 text-center">
          <Clock size={27} className="text-[var(--text-muted)]" />
          <p className="mt-3 text-sm font-semibold text-main">
            No recent orders
          </p>
          <p className="mt-1 text-xs text-secondary">
            New customer orders will appear here.
          </p>
        </div>
      </motion.section>

      {/* Quick Actions */}
      <motion.section variants={itemVariants}>
        <h2 className="mb-4 text-lg font-bold text-main">
          Quick Actions
        </h2>

        <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
          {quickActions.map((action) => {
            const Icon = action.icon;

            return (
              <Link
                key={action.title}
                href={action.href}
                className="group flex items-center justify-between gap-3 rounded-xl border border-[var(--border)] bg-[var(--surface)] p-5 transition hover:-translate-y-1 hover:border-brand hover:shadow-md"
              >
                <div className="flex items-center gap-3">
                  <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-brand-light text-brand">
                    <Icon size={21} />
                  </div>

                  <div>
                    <h3 className="text-sm font-bold text-main">
                      {action.title}
                    </h3>
                    <p className="mt-1 text-xs text-secondary">
                      {action.description}
                    </p>
                  </div>
                </div>

                <ArrowRight
                  size={18}
                  className="text-secondary transition group-hover:translate-x-1 group-hover:text-brand"
                />
              </Link>
            );
          })}
        </div>
      </motion.section>
    </motion.div>
  );
}
