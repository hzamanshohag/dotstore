
"use client";

import {
  useCallback,
  useEffect,
  useState,
  type FormEvent,
} from "react";

import {
  Truck,
  Plus,
  Pencil,
  Trash2,
  Loader2,
  X,
  CheckCircle2,
  XCircle,
  Search,
  Gift,
  MapPin,
  RefreshCw,
} from "lucide-react";

import { toast } from "sonner";

// ============================================
// TYPES
// ============================================

interface LocalizedText {
  en: string;
  bn: string;
}

interface FreeDelivery {
  enabled: boolean;
  minimumOrderAmount: number;
}

interface Delivery {
  _id: string;
  name: LocalizedText;
  shippingCharge: number;
  freeDelivery: FreeDelivery;
  isOffer: boolean;
  offerLabel: LocalizedText;
  sortOrder: number;
  status: "active" | "inactive";
  createdAt?: string;
  updatedAt?: string;
}

interface DeliveryForm {
  name: LocalizedText;
  shippingCharge: number;
  freeDelivery: FreeDelivery;
  isOffer: boolean;
  offerLabel: LocalizedText;
  sortOrder: number;
  status: "active" | "inactive";
}

interface ApiResponse<T> {
  success: boolean;
  message?: string;
  data?: T;
}

// ============================================
// INITIAL FORM
// ============================================

const initialForm: DeliveryForm = {
  name: {
    en: "",
    bn: "",
  },
  shippingCharge: 0,
  freeDelivery: {
    enabled: false,
    minimumOrderAmount: 0,
  },
  isOffer: false,
  offerLabel: {
    en: "",
    bn: "",
  },
  sortOrder: 0,
  status: "active",
};

// ============================================
// MAIN COMPONENT
// ============================================

export default function AdminDeliveriesPage() {
  const [deliveries, setDeliveries] = useState<Delivery[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [deletingId, setDeletingId] = useState<string | null>(null);

  const [showForm, setShowForm] = useState(false);
  const [editingDelivery, setEditingDelivery] =
    useState<Delivery | null>(null);

  const [form, setForm] = useState<DeliveryForm>(initialForm);
  const [search, setSearch] = useState("");

  // ============================================
  // INITIAL DATA FETCH
  // ============================================

  useEffect(() => {
    let cancelled = false;

    async function loadDeliveries() {
      try {
        const response = await fetch("/api/deliveries", {
          method: "GET",
          cache: "no-store",
        });

        const result: ApiResponse<Delivery[]> = await response.json();

        if (!response.ok || !result.success) {
          throw new Error(
            result.message || "Failed to load deliveries"
          );
        }

        if (!cancelled) {
          setDeliveries(result.data || []);
        }
      } catch (error) {
        if (!cancelled) {
          toast.error(
            error instanceof Error
              ? error.message
              : "Something went wrong"
          );
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    }

    void loadDeliveries();

    return () => {
      cancelled = true;
    };
  }, []);

  // ============================================
  // REFRESH DATA
  // Called by user actions, not directly by effect
  // ============================================

  const fetchDeliveries = useCallback(async () => {
    try {
      const response = await fetch("/api/deliveries", {
        method: "GET",
        cache: "no-store",
      });

      const result: ApiResponse<Delivery[]> = await response.json();

      if (!response.ok || !result.success) {
        throw new Error(
          result.message || "Failed to refresh deliveries"
        );
      }

      setDeliveries(result.data || []);
    } catch (error) {
      toast.error(
        error instanceof Error
          ? error.message
          : "Failed to refresh deliveries"
      );
    }
  }, []);

  // ============================================
  // FORM HELPERS
  // ============================================

  const openCreateForm = () => {
    setEditingDelivery(null);
    setForm(initialForm);
    setShowForm(true);
  };

  const openEditForm = (delivery: Delivery) => {
    setEditingDelivery(delivery);

    setForm({
      name: {
        en: delivery.name?.en || "",
        bn: delivery.name?.bn || "",
      },
      shippingCharge: delivery.shippingCharge ?? 0,
      freeDelivery: {
        enabled: delivery.freeDelivery?.enabled ?? false,
        minimumOrderAmount:
          delivery.freeDelivery?.minimumOrderAmount ?? 0,
      },
      isOffer: delivery.isOffer ?? false,
      offerLabel: {
        en: delivery.offerLabel?.en || "",
        bn: delivery.offerLabel?.bn || "",
      },
      sortOrder: delivery.sortOrder ?? 0,
      status: delivery.status || "active",
    });

    setShowForm(true);
  };

  const closeForm = () => {
    if (saving) return;

    setShowForm(false);
    setEditingDelivery(null);
    setForm(initialForm);
  };

  const updateLocalizedField = (
    field: "name" | "offerLabel",
    language: "en" | "bn",
    value: string
  ) => {
    setForm((previous) => ({
      ...previous,
      [field]: {
        ...previous[field],
        [language]: value,
      },
    }));
  };

  // ============================================
  // CREATE / UPDATE DELIVERY
  // ============================================

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    if (!form.name.en.trim() || !form.name.bn.trim()) {
      toast.error("Please enter delivery names in both languages");
      return;
    }

    if (form.shippingCharge < 0) {
      toast.error("Shipping charge cannot be negative");
      return;
    }

    if (
      form.freeDelivery.enabled &&
      form.freeDelivery.minimumOrderAmount < 0
    ) {
      toast.error("Minimum order amount cannot be negative");
      return;
    }

    try {
      setSaving(true);

      const isEditing = Boolean(editingDelivery);

      const url = isEditing
        ? `/api/deliveries/${editingDelivery?._id}`
        : "/api/deliveries";

      const response = await fetch(url, {
        method: isEditing ? "PATCH" : "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(form),
      });

      const result: ApiResponse<Delivery> = await response.json();

      if (!response.ok || !result.success) {
        throw new Error(
          result.message || "Failed to save delivery"
        );
      }

      toast.success(
        isEditing
          ? "Delivery updated successfully"
          : "Delivery created successfully"
      );

      setShowForm(false);
      setEditingDelivery(null);
      setForm(initialForm);

      await fetchDeliveries();
    } catch (error) {
      toast.error(
        error instanceof Error
          ? error.message
          : "Something went wrong"
      );
    } finally {
      setSaving(false);
    }
  };

  // ============================================
  // DELETE DELIVERY
  // ============================================

  const handleDelete = async (id: string) => {
    const confirmed = window.confirm(
      "Are you sure you want to delete this delivery option?"
    );

    if (!confirmed) return;

    try {
      setDeletingId(id);

      const response = await fetch(`/api/deliveries/${id}`, {
        method: "DELETE",
      });

      const result: ApiResponse<unknown> = await response.json();

      if (!response.ok || !result.success) {
        throw new Error(
          result.message || "Failed to delete delivery"
        );
      }

      toast.success("Delivery deleted successfully");

      setDeliveries((previous) =>
        previous.filter((delivery) => delivery._id !== id)
      );
    } catch (error) {
      toast.error(
        error instanceof Error
          ? error.message
          : "Failed to delete delivery"
      );
    } finally {
      setDeletingId(null);
    }
  };

  // ============================================
  // SEARCH
  // ============================================

  const filteredDeliveries = deliveries.filter((delivery) => {
    const keyword = search.toLowerCase().trim();

    if (!keyword) return true;

    return (
      delivery.name.en.toLowerCase().includes(keyword) ||
      delivery.name.bn.toLowerCase().includes(keyword) ||
      delivery.offerLabel?.en?.toLowerCase().includes(keyword) ||
      delivery.offerLabel?.bn?.toLowerCase().includes(keyword)
    );
  });

  // ============================================
  // STATISTICS
  // ============================================

  const totalDeliveries = deliveries.length;

  const activeDeliveries = deliveries.filter(
    (delivery) => delivery.status === "active"
  ).length;

  const offerDeliveries = deliveries.filter(
    (delivery) => delivery.isOffer
  ).length;

  const freeDeliveries = deliveries.filter(
    (delivery) => delivery.freeDelivery?.enabled
  ).length;

  // ============================================
  // RENDER
  // ============================================

  return (
    <div className="space-y-6 p-4 md:p-6">
      {/* HEADER */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">
            Delivery Management
          </h1>

          <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
            Manage delivery charges, free delivery and delivery offers.
          </p>
        </div>

        <div className="flex gap-2">
          <button
            type="button"
            onClick={fetchDeliveries}
            disabled={loading}
            className="inline-flex items-center gap-2 rounded-lg border border-gray-300 px-4 py-2.5 text-sm font-medium text-gray-700 hover:bg-gray-50 disabled:opacity-50 dark:border-gray-700 dark:text-gray-200 dark:hover:bg-gray-800"
          >
            <RefreshCw
              size={16}
              className={loading ? "animate-spin" : ""}
            />
            Refresh
          </button>

          <button
            type="button"
            onClick={openCreateForm}
            className="inline-flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-blue-700"
          >
            <Plus size={18} />
            Add Delivery
          </button>
        </div>
      </div>

      {/* STATISTICS */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          title="Total Deliveries"
          value={totalDeliveries}
          icon={<Truck size={22} />}
        />

        <StatCard
          title="Active Deliveries"
          value={activeDeliveries}
          icon={<CheckCircle2 size={22} />}
        />

        <StatCard
          title="Offer Deliveries"
          value={offerDeliveries}
          icon={<Gift size={22} />}
        />

        <StatCard
          title="Free Delivery"
          value={freeDeliveries}
          icon={<MapPin size={22} />}
        />
      </div>

      {/* SEARCH */}
      <div className="relative max-w-md">
        <Search
          size={18}
          className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
        />

        <input
          type="text"
          value={search}
          onChange={(event) => setSearch(event.target.value)}
          placeholder="Search delivery..."
          className="w-full rounded-lg border border-gray-300 bg-white py-2.5 pl-10 pr-4 text-sm outline-none focus:border-blue-500 dark:border-gray-700 dark:bg-gray-900 dark:text-white"
        />
      </div>

      {/* TABLE */}
      <div className="overflow-hidden rounded-xl border border-gray-200 bg-white dark:border-gray-800 dark:bg-gray-900">
        {loading ? (
          <div className="flex min-h-64 items-center justify-center">
            <Loader2
              size={32}
              className="animate-spin text-blue-600"
            />
          </div>
        ) : filteredDeliveries.length === 0 ? (
          <div className="flex min-h-64 flex-col items-center justify-center px-4 text-center">
            <Truck size={42} className="mb-3 text-gray-300" />

            <h3 className="text-lg font-semibold text-gray-800 dark:text-white">
              No delivery options found
            </h3>

            <p className="mt-1 text-sm text-gray-500">
              Add a delivery option or change your search.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[900px] text-left text-sm">
              <thead className="border-b border-gray-200 bg-gray-50 dark:border-gray-800 dark:bg-gray-800/50">
                <tr>
                  <th className="px-5 py-4 font-semibold text-gray-700 dark:text-gray-200">
                    Delivery Name
                  </th>

                  <th className="px-5 py-4 font-semibold text-gray-700 dark:text-gray-200">
                    Shipping Charge
                  </th>

                  <th className="px-5 py-4 font-semibold text-gray-700 dark:text-gray-200">
                    Free Delivery
                  </th>

                  <th className="px-5 py-4 font-semibold text-gray-700 dark:text-gray-200">
                    Offer
                  </th>

                  <th className="px-5 py-4 font-semibold text-gray-700 dark:text-gray-200">
                    Sort Order
                  </th>

                  <th className="px-5 py-4 font-semibold text-gray-700 dark:text-gray-200">
                    Status
                  </th>

                  <th className="px-5 py-4 text-right font-semibold text-gray-700 dark:text-gray-200">
                    Actions
                  </th>
                </tr>
              </thead>

              <tbody className="divide-y divide-gray-100 dark:divide-gray-800">
                {filteredDeliveries.map((delivery) => (
                  <tr
                    key={delivery._id}
                    className="hover:bg-gray-50 dark:hover:bg-gray-800/40"
                  >
                    <td className="px-5 py-4">
                      <p className="font-semibold text-gray-900 dark:text-white">
                        {delivery.name.en}
                      </p>

                      <p className="mt-1 text-xs text-gray-500">
                        {delivery.name.bn}
                      </p>

                      {delivery.isOffer && (
                        <p className="mt-1 text-xs text-orange-600">
                          {delivery.offerLabel?.en}
                        </p>
                      )}
                    </td>

                    <td className="px-5 py-4 font-medium text-gray-800 dark:text-gray-200">
                      ৳{delivery.shippingCharge}
                    </td>

                    <td className="px-5 py-4">
                      {delivery.freeDelivery?.enabled ? (
                        <div>
                          <span className="rounded-full bg-green-100 px-2.5 py-1 text-xs font-medium text-green-700 dark:bg-green-900/30 dark:text-green-400">
                            Enabled
                          </span>

                          <p className="mt-2 text-xs text-gray-500">
                            Min: ৳
                            {delivery.freeDelivery.minimumOrderAmount}
                          </p>
                        </div>
                      ) : (
                        <span className="text-gray-400">Disabled</span>
                      )}
                    </td>

                    <td className="px-5 py-4">
                      {delivery.isOffer ? (
                        <span className="rounded-full bg-orange-100 px-2.5 py-1 text-xs font-medium text-orange-700 dark:bg-orange-900/30 dark:text-orange-400">
                          Offer Only
                        </span>
                      ) : (
                        <span className="text-gray-400">Regular</span>
                      )}
                    </td>

                    <td className="px-5 py-4 text-gray-700 dark:text-gray-300">
                      {delivery.sortOrder}
                    </td>

                    <td className="px-5 py-4">
                      {delivery.status === "active" ? (
                        <span className="inline-flex items-center gap-1 rounded-full bg-green-100 px-2.5 py-1 text-xs font-medium text-green-700 dark:bg-green-900/30 dark:text-green-400">
                          <CheckCircle2 size={13} />
                          Active
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 rounded-full bg-red-100 px-2.5 py-1 text-xs font-medium text-red-700 dark:bg-red-900/30 dark:text-red-400">
                          <XCircle size={13} />
                          Inactive
                        </span>
                      )}
                    </td>

                    <td className="px-5 py-4">
                      <div className="flex justify-end gap-2">
                        <button
                          type="button"
                          onClick={() => openEditForm(delivery)}
                          className="rounded-lg p-2 text-blue-600 hover:bg-blue-50 dark:hover:bg-blue-900/20"
                          title="Edit delivery"
                        >
                          <Pencil size={16} />
                        </button>

                        <button
                          type="button"
                          onClick={() => handleDelete(delivery._id)}
                          disabled={deletingId === delivery._id}
                          className="rounded-lg p-2 text-red-600 hover:bg-red-50 disabled:opacity-50 dark:hover:bg-red-900/20"
                          title="Delete delivery"
                        >
                          {deletingId === delivery._id ? (
                            <Loader2
                              size={16}
                              className="animate-spin"
                            />
                          ) : (
                            <Trash2 size={16} />
                          )}
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* CREATE / EDIT MODAL */}
      {showForm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-black/50 p-4">
          <div className="my-auto w-full max-w-2xl rounded-xl bg-white shadow-xl dark:bg-gray-900">
            {/* MODAL HEADER */}
            <div className="flex items-center justify-between border-b border-gray-200 px-6 py-4 dark:border-gray-800">
              <div>
                <h2 className="text-lg font-bold text-gray-900 dark:text-white">
                  {editingDelivery
                    ? "Update Delivery"
                    : "Create Delivery"}
                </h2>

                <p className="mt-1 text-xs text-gray-500">
                  Configure delivery details for your store.
                </p>
              </div>

              <button
                type="button"
                onClick={closeForm}
                disabled={saving}
                className="rounded-lg p-2 text-gray-500 hover:bg-gray-100 dark:hover:bg-gray-800"
              >
                <X size={20} />
              </button>
            </div>

            {/* FORM */}
            <form onSubmit={handleSubmit}>
              <div className="max-h-[70vh] space-y-5 overflow-y-auto p-6">
                {/* ENGLISH NAME */}
                <FormField label="Delivery Name (English)" required>
                  <input
                    type="text"
                    required
                    value={form.name.en}
                    onChange={(event) =>
                      updateLocalizedField(
                        "name",
                        "en",
                        event.target.value
                      )
                    }
                    placeholder="Anywhere in Bangladesh"
                    className={inputClass}
                  />
                </FormField>

                {/* BANGLA NAME */}
                <FormField label="Delivery Name (Bangla)" required>
                  <input
                    type="text"
                    required
                    value={form.name.bn}
                    onChange={(event) =>
                      updateLocalizedField(
                        "name",
                        "bn",
                        event.target.value
                      )
                    }
                    placeholder="সারা বাংলাদেশ"
                    className={inputClass}
                  />
                </FormField>

                {/* SHIPPING CHARGE */}
                <FormField label="Shipping Charge (BDT)" required>
                  <input
                    type="number"
                    min="0"
                    required
                    value={form.shippingCharge}
                    onChange={(event) =>
                      setForm((previous) => ({
                        ...previous,
                        shippingCharge: Number(event.target.value),
                      }))
                    }
                    className={inputClass}
                  />
                </FormField>

                {/* FREE DELIVERY */}
                <div className="rounded-lg border border-gray-200 p-4 dark:border-gray-700">
                  <label className="flex cursor-pointer items-center justify-between gap-3">
                    <div>
                      <p className="font-semibold text-gray-900 dark:text-white">
                        Enable Free Delivery
                      </p>

                      <p className="mt-1 text-xs text-gray-500">
                        Free delivery after reaching the minimum order amount.
                      </p>
                    </div>

                    <input
                      type="checkbox"
                      checked={form.freeDelivery.enabled}
                      onChange={(event) =>
                        setForm((previous) => ({
                          ...previous,
                          freeDelivery: {
                            ...previous.freeDelivery,
                            enabled: event.target.checked,
                          },
                        }))
                      }
                      className="h-5 w-5 accent-blue-600"
                    />
                  </label>

                  {form.freeDelivery.enabled && (
                    <div className="mt-4">
                      <FormField label="Minimum Order Amount (BDT)">
                        <input
                          type="number"
                          min="0"
                          value={
                            form.freeDelivery.minimumOrderAmount
                          }
                          onChange={(event) =>
                            setForm((previous) => ({
                              ...previous,
                              freeDelivery: {
                                ...previous.freeDelivery,
                                minimumOrderAmount: Number(
                                  event.target.value
                                ),
                              },
                            }))
                          }
                          className={inputClass}
                        />
                      </FormField>
                    </div>
                  )}
                </div>

                {/* OFFER DELIVERY */}
                <div className="rounded-lg border border-gray-200 p-4 dark:border-gray-700">
                  <label className="flex cursor-pointer items-center justify-between gap-3">
                    <div>
                      <p className="font-semibold text-gray-900 dark:text-white">
                        Offer Products Only
                      </p>

                      <p className="mt-1 text-xs text-gray-500">
                        Use this delivery option for eligible offer products.
                      </p>
                    </div>

                    <input
                      type="checkbox"
                      checked={form.isOffer}
                      onChange={(event) =>
                        setForm((previous) => ({
                          ...previous,
                          isOffer: event.target.checked,
                        }))
                      }
                      className="h-5 w-5 accent-orange-500"
                    />
                  </label>

                  {form.isOffer && (
                    <div className="mt-4 space-y-4">
                      <FormField label="Offer Label (English)">
                        <input
                          type="text"
                          value={form.offerLabel.en}
                          onChange={(event) =>
                            updateLocalizedField(
                              "offerLabel",
                              "en",
                              event.target.value
                            )
                          }
                          placeholder="Offer Products Only"
                          className={inputClass}
                        />
                      </FormField>

                      <FormField label="Offer Label (Bangla)">
                        <input
                          type="text"
                          value={form.offerLabel.bn}
                          onChange={(event) =>
                            updateLocalizedField(
                              "offerLabel",
                              "bn",
                              event.target.value
                            )
                          }
                          placeholder="শুধুমাত্র অফার প্রোডাক্টের জন্য"
                          className={inputClass}
                        />
                      </FormField>
                    </div>
                  )}
                </div>

                {/* SORT ORDER */}
                <FormField label="Sort Order">
                  <input
                    type="number"
                    min="0"
                    value={form.sortOrder}
                    onChange={(event) =>
                      setForm((previous) => ({
                        ...previous,
                        sortOrder: Number(event.target.value),
                      }))
                    }
                    className={inputClass}
                  />
                </FormField>

                {/* STATUS */}
                <FormField label="Status">
                  <select
                    value={form.status}
                    onChange={(event) =>
                      setForm((previous) => ({
                        ...previous,
                        status: event.target.value as
                          | "active"
                          | "inactive",
                      }))
                    }
                    className={inputClass}
                  >
                    <option value="active">Active</option>
                    <option value="inactive">Inactive</option>
                  </select>
                </FormField>
              </div>

              {/* MODAL FOOTER */}
              <div className="flex justify-end gap-3 border-t border-gray-200 px-6 py-4 dark:border-gray-800">
                <button
                  type="button"
                  onClick={closeForm}
                  disabled={saving}
                  className="rounded-lg border border-gray-300 px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50 disabled:opacity-50 dark:border-gray-700 dark:text-gray-200 dark:hover:bg-gray-800"
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  disabled={saving}
                  className="inline-flex items-center gap-2 rounded-lg bg-blue-600 px-5 py-2 text-sm font-semibold text-white hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {saving && (
                    <Loader2 size={16} className="animate-spin" />
                  )}

                  {editingDelivery ? "Update Delivery" : "Create Delivery"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

// ============================================
// REUSABLE FORM FIELD
// ============================================

function FormField({
  label,
  required,
  children,
}: {
  label: string;
  required?: boolean;
  children: React.ReactNode;
}) {
  return (
    <div className="space-y-2">
      <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">
        {label}

        {required && (
          <span className="ml-1 text-red-500">*</span>
        )}
      </label>

      {children}
    </div>
  );
}

// ============================================
// STAT CARD
// ============================================

function StatCard({
  title,
  value,
  icon,
}: {
  title: string;
  value: number;
  icon: React.ReactNode;
}) {
  return (
    <div className="rounded-xl border border-gray-200 bg-white p-5 dark:border-gray-800 dark:bg-gray-900">
      <div className="flex items-center justify-between">
        <div>
          <p className="text-sm text-gray-500 dark:text-gray-400">
            {title}
          </p>

          <p className="mt-2 text-2xl font-bold text-gray-900 dark:text-white">
            {value}
          </p>
        </div>

        <div className="rounded-lg bg-blue-50 p-3 text-blue-600 dark:bg-blue-900/20 dark:text-blue-400">
          {icon}
        </div>
      </div>
    </div>
  );
}

// ============================================
// INPUT STYLE
// ============================================

const inputClass =
  "w-full rounded-lg border border-gray-300 bg-white px-3 py-2.5 text-sm text-gray-900 outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-500/10 dark:border-gray-700 dark:bg-gray-800 dark:text-white";
