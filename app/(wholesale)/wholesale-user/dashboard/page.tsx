
"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import {
  ShoppingCart,
  PackageCheck,
  Heart,
  Wallet,
  MessageCircle,
  ArrowRight,
  ShoppingBag,
  Headset,
  ClipboardList,
  TrendingUp,
  Clock,
} from "lucide-react";

const stats = [
  {
    title: "Total orders placed",
    value: "0",
    description: "All your orders",
    icon: ShoppingCart,
    gradient: "from-purple-50 to-blue-100",
    iconGradient: "from-blue-500 to-indigo-600",
    href: "/account/orders",
  },
  {
    title: "Running orders",
    value: "0",
    description: "Currently processing",
    icon: PackageCheck,
    gradient: "from-sky-50 to-cyan-100",
    iconGradient: "from-amber-400 to-orange-500",
    href: "/account/orders",
  },
  {
    title: "Items in cart",
    value: "0",
    description: "Ready for checkout",
    icon: ShoppingBag,
    gradient: "from-pink-50 to-indigo-100",
    iconGradient: "from-emerald-400 to-cyan-500",
    href: "/cart",
  },
  {
    title: "Products in wishlist",
    value: "0",
    description: "Your saved products",
    icon: Heart,
    gradient: "from-sky-50 to-fuchsia-100",
    iconGradient: "from-orange-500 to-orange-600",
    href: "/account/wishlist",
  },
  {
    title: "Amount spent",
    value: "৳0",
    description: "Your total purchases",
    icon: Wallet,
    gradient: "from-indigo-100 to-fuchsia-100",
    iconGradient: "from-blue-500 to-cyan-500",
    href: "/account/orders",
  },
  {
    title: "Opened tickets",
    value: "0",
    description: "Support requests",
    icon: MessageCircle,
    gradient: "from-blue-50 to-cyan-100",
    iconGradient: "from-pink-400 to-purple-600",
    href: "/account/tickets",
  },
];

const containerVariants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: {
      staggerChildren: 0.08,
    },
  },
};

const itemVariants = {
  hidden: {
    opacity: 0,
    y: 15,
  },
  visible: {
    opacity: 1,
    y: 0,
    transition: {
      duration: 0.35,
    },
  },
};

function StatCard({
  title,
  value,
  description,
  icon: Icon,
  gradient,
  iconGradient,
  href,
}: {
  title: string;
  value: string;
  description: string;
  icon: React.ElementType;
  gradient: string;
  iconGradient: string;
  href: string;
}) {
  return (
    <motion.div variants={itemVariants}>
      <Link
        href={href}
        className={`group flex min-h-[125px] items-center justify-between gap-3 rounded-2xl bg-gradient-to-br ${gradient} p-5 transition-all duration-300 hover:-translate-y-1 hover:shadow-lg`}
      >
        <div className="min-w-0">
          <h3 className="text-3xl font-bold tracking-tight text-[#303030]">
            {value}
          </h3>

          <p className="mt-1 text-sm font-semibold text-gray-600">
            {title}
          </p>

          <p className="mt-1 text-xs text-gray-400">
            {description}
          </p>
        </div>

        <div
          className={`flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br ${iconGradient} text-white shadow-md transition-transform duration-300 group-hover:scale-110`}
        >
          <Icon size={27} strokeWidth={2.1} />
        </div>
      </Link>
    </motion.div>
  );
}

function DashboardSection({
  title,
  action,
  href,
  icon: Icon,
  children,
}: {
  title: string;
  action: string;
  href: string;
  icon: React.ElementType;
  children: React.ReactNode;
}) {
  return (
    <motion.section
      variants={itemVariants}
      className="overflow-hidden rounded-xl border border-[var(--border)] bg-[var(--surface)]"
    >
      <div className="flex items-center justify-between gap-3 bg-[#303030] px-4 py-3.5 text-white sm:px-5">
        <h2 className="flex items-center gap-2 text-base font-bold sm:text-lg">
          <Icon size={19} />
          {title}
        </h2>

        <Link
          href={href}
          className="flex shrink-0 items-center gap-1 rounded-md bg-white px-3 py-2 text-xs font-semibold text-[#303030] transition hover:bg-gray-200 sm:text-sm"
        >
          {action}
          <ArrowRight size={14} />
        </Link>
      </div>

      {children}
    </motion.section>
  );
}

function EmptyState({
  icon: Icon,
  title,
  description,
  action,
  href,
}: {
  icon: React.ElementType;
  title: string;
  description: string;
  action?: string;
  href?: string;
}) {
  return (
    <div className="flex min-h-[150px] flex-col items-center justify-center px-4 py-7 text-center">
      <div className="mb-3 flex h-11 w-11 items-center justify-center rounded-full bg-[var(--primary-light)] text-brand">
        <Icon size={21} />
      </div>

      <h3 className="text-sm font-semibold text-main">{title}</h3>

      <p className="mt-1 text-xs text-secondary">{description}</p>

      {action && href && (
        <Link
          href={href}
          className="mt-3 text-xs font-semibold text-brand hover:text-brand-dark hover:underline"
        >
          {action}
        </Link>
      )}
    </div>
  );
}

export default function AccountDashboard() {
  return (
    <motion.div
      variants={containerVariants}
      initial="hidden"
      animate="visible"
      className="min-w-0 space-y-6"
    >
      {/* Dashboard Heading */}
      <motion.div
        variants={itemVariants}
        className="flex flex-wrap items-center justify-between gap-3"
      >
        <div>
          <h2 className="text-xl font-bold text-main sm:text-2xl">
            Dashboard Overview
          </h2>

          <p className="mt-1 text-sm text-secondary">
            Welcome back! Here is your account summary.
          </p>
        </div>

        <Link
          href="/products"
          className="inline-flex items-center gap-2 rounded-lg bg-brand px-4 py-2.5 text-sm font-semibold text-white shadow-brand-button transition hover:bg-brand-hover"
        >
          <ShoppingBag size={17} />
          Shop Now
        </Link>
      </motion.div>

      {/* Statistics Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {stats.map((stat) => (
          <StatCard key={stat.title} {...stat} />
        ))}
      </div>

      {/* Recent Orders */}
      <DashboardSection
        title="Recent Orders"
        action="All Orders"
        href="/account/orders"
        icon={ClipboardList}
      >
        <div className="bg-[var(--surface)]">
          <EmptyState
            icon={ShoppingCart}
            title="No orders found"
            description="You haven't placed any orders yet."
            action="Start shopping"
            href="/products"
          />
        </div>
      </DashboardSection>

      {/* Wishlist Items */}
      <DashboardSection
        title="Wishlist Items"
        action="View More"
        href="/account/wishlist"
        icon={Heart}
      >
        <div className="bg-[var(--surface)]">
          <EmptyState
            icon={Heart}
            title="Your wishlist is empty"
            description="Save your favorite products to find them easily."
            action="Explore products"
            href="/products"
          />
        </div>
      </DashboardSection>



      {/* Quick Actions */}
      <motion.section variants={itemVariants}>
        <h2 className="mb-4 text-lg font-bold text-main">
          Quick Actions
        </h2>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
          <Link
            href="/account/orders"
            className="flex items-center gap-3 rounded-xl border border-[var(--border)] bg-[var(--surface)] p-4 transition hover:border-brand hover:shadow-sm"
          >
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-brand-light text-brand">
              <ShoppingCart size={20} />
            </div>

            <div>
              <h3 className="text-sm font-semibold text-main">
                Track Orders
              </h3>
              <p className="text-xs text-secondary">
                Check order status
              </p>
            </div>
          </Link>

          <Link
            href="/account/profile"
            className="flex items-center gap-3 rounded-xl border border-[var(--border)] bg-[var(--surface)] p-4 transition hover:border-brand hover:shadow-sm"
          >
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-brand-light text-brand">
              <UserRoundIcon />
            </div>

            <div>
              <h3 className="text-sm font-semibold text-main">
                Edit Profile
              </h3>
              <p className="text-xs text-secondary">
                Update your information
              </p>
            </div>
          </Link>

          <Link
            href="/account/tickets"
            className="flex items-center gap-3 rounded-xl border border-[var(--border)] bg-[var(--surface)] p-4 transition hover:border-brand hover:shadow-sm"
          >
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-brand-light text-brand">
              <Headset size={20} />
            </div>

            <div>
              <h3 className="text-sm font-semibold text-main">
                Get Support
              </h3>
              <p className="text-xs text-secondary">
                We are here to help
              </p>
            </div>
          </Link>
        </div>
      </motion.section>
    </motion.div>
  );
}

function UserRoundIcon() {
  return <TrendingUp size={20} />;
}
