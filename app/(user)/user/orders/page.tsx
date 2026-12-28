
"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import {
  Search,
  ShoppingBag,
  Package,
  Eye,
  ArrowRight,
  CalendarDays,
  CreditCard,
  Filter,
  ClipboardList,
  Clock,
} from "lucide-react";

type OrderStatus =
  | "Pending"
  | "Processing"
  | "Shipped"
  | "Delivered"
  | "Cancelled";

type PaymentStatus = "Paid" | "Unpaid" | "Refunded";

interface Order {
  _id: string;
  orderNumber: string;
  createdAt: string;
  totalAmount: number;
  status: OrderStatus;
  paymentStatus: PaymentStatus;
  paymentType: string;
  productsCount: number;
}

const orders: Order[] = [];

const filters = [
  "All",
  "Pending",
  "Processing",
  "Shipped",
  "Delivered",
  "Cancelled",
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

function StatusBadge({ status }: { status: string }) {
  const styles: Record<string, string> = {
    Pending: "bg-amber-50 text-amber-600",
    Processing: "bg-blue-50 text-blue-600",
    Shipped: "bg-purple-50 text-purple-600",
    Delivered: "bg-emerald-50 text-emerald-600",
    Cancelled: "bg-red-50 text-red-600",
    Paid: "bg-emerald-50 text-emerald-600",
    Unpaid: "bg-amber-50 text-amber-600",
    Refunded: "bg-purple-50 text-purple-600",
  };

  return (
    <span
      className={`inline-flex rounded-full px-3 py-1 text-xs font-semibold ${
        styles[status] || "bg-gray-100 text-gray-600"
      }`}
    >
      {status}
    </span>
  );
}

export default function MyOrdersPage() {
  const [search, setSearch] = useState("");
  const [activeFilter, setActiveFilter] = useState("All");

  const filteredOrders = useMemo(() => {
    return orders.filter((order) => {
      const matchesSearch = order.orderNumber
        .toLowerCase()
        .includes(search.toLowerCase());

      const matchesFilter =
        activeFilter === "All" || order.status === activeFilter;

      return matchesSearch && matchesFilter;
    });
  }, [search, activeFilter]);

  const formatDate = (date: string) => {
    return new Date(date).toLocaleDateString("en-BD", {
      day: "numeric",
      month: "short",
      year: "numeric",
    });
  };

  return (
    <motion.div
      variants={containerVariants}
      initial="hidden"
      animate="visible"
      className="min-w-0 space-y-6"
    >
      {/* Page Header */}
      <motion.div
        variants={itemVariants}
        className="flex flex-wrap items-center justify-between gap-3"
      >
        <div>
          <h1 className="text-xl font-bold text-main sm:text-2xl">
            My Orders
          </h1>

          <p className="mt-1 text-sm text-secondary">
            Track and manage all your purchases.
          </p>
        </div>

        <Link
          href="/products"
          className="inline-flex items-center gap-2 rounded-lg bg-brand px-4 py-2.5 text-sm font-semibold text-white shadow-brand-button transition hover:bg-brand-hover"
        >
          <ShoppingBag size={17} />
          Continue Shopping
        </Link>
      </motion.div>

      {/* Order Summary */}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        {[
          {
            label: "Total Orders",
            value: orders.length,
            icon: ClipboardList,
          },
          {
            label: "Processing",
            value: orders.filter((o) => o.status === "Processing").length,
            icon: Package,
          },
          {
            label: "Delivered",
            value: orders.filter((o) => o.status === "Delivered").length,
            icon: ShoppingBag,
          },
          {
            label: "Cancelled",
            value: orders.filter((o) => o.status === "Cancelled").length,
            icon: CreditCard,
          },
        ].map((item) => {
          const Icon = item.icon;

          return (
            <motion.div
              key={item.label}
              variants={itemVariants}
              className="rounded-xl border border-[var(--border)] bg-[var(--surface)] p-4"
            >
              <div className="flex items-center justify-between gap-2">
                <p className="text-xs font-medium text-secondary sm:text-sm">
                  {item.label}
                </p>

                <Icon size={18} className="text-brand" />
              </div>

              <h3 className="mt-3 text-2xl font-bold text-main">
                {item.value}
              </h3>
            </motion.div>
          );
        })}
      </div>

      {/* Orders Container */}
      <motion.section
        variants={itemVariants}
        className="overflow-hidden rounded-xl border border-[var(--border)] bg-[var(--surface)]"
      >
        {/* Section Header */}
        <div className="border-b border-[var(--border)] p-4 sm:p-5">
          <h2 className="text-base font-bold text-main">
            Order History
          </h2>

          <p className="mt-1 text-xs text-secondary">
            View your previous and current orders.
          </p>
        </div>

        {/* Search and Filter */}
        <div className="flex flex-col gap-3 border-b border-[var(--border)] p-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="relative w-full sm:max-w-xs">
            <Search
              size={18}
              className="absolute left-3 top-1/2 -translate-y-1/2 text-[var(--text-muted)]"
            />

            <input
              type="text"
              placeholder="Search order number..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="input-brand h-11 w-full rounded-lg pl-10 pr-4 text-sm outline-none"
            />
          </div>

          <div className="flex items-center gap-2">
            <Filter size={17} className="text-secondary" />

            <select
              value={activeFilter}
              onChange={(e) => setActiveFilter(e.target.value)}
              className="input-brand h-11 flex-1 rounded-lg px-3 text-sm outline-none sm:flex-none"
            >
              {filters.map((filter) => (
                <option key={filter} value={filter}>
                  {filter === "All" ? "All Orders" : filter}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Desktop Table */}
        {filteredOrders.length > 0 ? (
          <>
            <div className="hidden overflow-x-auto md:block">
              <table className="w-full text-left">
                <thead className="bg-[var(--surface-secondary)] text-xs font-semibold uppercase text-secondary">
                  <tr>
                    <th className="px-5 py-4">Order Number</th>
                    <th className="px-5 py-4">Date</th>
                    <th className="px-5 py-4">Items</th>
                    <th className="px-5 py-4">Total</th>
                    <th className="px-5 py-4">Payment</th>
                    <th className="px-5 py-4">Status</th>
                    <th className="px-5 py-4 text-right">Action</th>
                  </tr>
                </thead>

                <tbody className="divide-y divide-[var(--border)]">
                  {filteredOrders.map((order) => (
                    <tr
                      key={order._id}
                      className="transition hover:bg-[var(--surface-secondary)]"
                    >
                      <td className="px-5 py-4 text-sm font-semibold text-main">
                        {order.orderNumber}
                      </td>

                      <td className="px-5 py-4 text-sm text-secondary">
                        {formatDate(order.createdAt)}
                      </td>

                      <td className="px-5 py-4 text-sm text-secondary">
                        {order.productsCount} items
                      </td>

                      <td className="px-5 py-4 text-sm font-bold text-main">
                        ৳{order.totalAmount.toLocaleString("en-BD")}
                      </td>

                      <td className="px-5 py-4">
                        <StatusBadge status={order.paymentStatus} />
                      </td>

                      <td className="px-5 py-4">
                        <StatusBadge status={order.status} />
                      </td>

                      <td className="px-5 py-4 text-right">
                        <Link
                          href={`/user/orders/${order._id}`}
                          className="inline-flex items-center gap-1 rounded-lg border border-[var(--border)] px-3 py-2 text-xs font-semibold text-brand transition hover:border-brand hover:bg-brand-light"
                        >
                          <Eye size={15} />
                          View
                        </Link>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Mobile Order Cards */}
            <div className="space-y-3 p-4 md:hidden">
              {filteredOrders.map((order) => (
                <div
                  key={order._id}
                  className="rounded-xl border border-[var(--border)] p-4"
                >
                  <div className="flex items-center justify-between gap-2">
                    <h3 className="text-sm font-bold text-main">
                      {order.orderNumber}
                    </h3>

                    <StatusBadge status={order.status} />
                  </div>

                  <div className="mt-4 grid grid-cols-2 gap-3">
                    <div>
                      <p className="text-xs text-secondary">Order Date</p>
                      <p className="mt-1 text-sm font-medium text-main">
                        {formatDate(order.createdAt)}
                      </p>
                    </div>

                    <div>
                      <p className="text-xs text-secondary">Total Amount</p>
                      <p className="mt-1 text-sm font-bold text-main">
                        ৳{order.totalAmount.toLocaleString("en-BD")}
                      </p>
                    </div>

                    <div>
                      <p className="text-xs text-secondary">Products</p>
                      <p className="mt-1 text-sm text-main">
                        {order.productsCount} items
                      </p>
                    </div>

                    <div>
                      <p className="text-xs text-secondary">Payment</p>
                      <div className="mt-1">
                        <StatusBadge status={order.paymentStatus} />
                      </div>
                    </div>
                  </div>

                  <Link
                    href={`/user/orders/${order._id}`}
                    className="mt-4 flex w-full items-center justify-center gap-2 rounded-lg border border-[var(--border)] py-2.5 text-sm font-semibold text-brand hover:bg-brand-light"
                  >
                    <Eye size={16} />
                    View Order Details
                  </Link>
                </div>
              ))}
            </div>
          </>
        ) : (
          /* Empty State */
          <div className="flex min-h-[320px] flex-col items-center justify-center px-5 py-12 text-center">
            <div className="mb-5 flex h-20 w-20 items-center justify-center rounded-full bg-brand-light text-brand">
              <ShoppingBag size={34} strokeWidth={1.5} />
            </div>

            <h3 className="text-lg font-bold text-main">
              {search || activeFilter !== "All"
                ? "No matching orders"
                : "No orders yet"}
            </h3>

            <p className="mt-2 max-w-sm text-sm text-secondary">
              {search || activeFilter !== "All"
                ? "Try changing your search or order status filter."
                : "You haven't placed any orders yet. Explore our products and place your first order."}
            </p>

            <Link
              href="/products"
              className="mt-6 inline-flex items-center gap-2 rounded-lg bg-brand px-5 py-3 text-sm font-semibold text-white shadow-brand-button transition hover:bg-brand-hover"
            >
              Start Shopping
              <ArrowRight size={17} />
            </Link>
          </div>
        )}
      </motion.section>

      {/* Information */}
      <motion.div
        variants={itemVariants}
        className="flex items-start gap-3 rounded-xl border border-[var(--border)] bg-[var(--surface)] p-4"
      >
        <Clock size={19} className="mt-0.5 shrink-0 text-brand" />

        <div>
          <h3 className="text-sm font-semibold text-main">
            Order Information
          </h3>

          <p className="mt-1 text-xs leading-5 text-secondary">
            You can track your orders and check payment status from this page.
            For order-related assistance, please contact our support team.
          </p>
        </div>
      </motion.div>
    </motion.div>
  );
}
