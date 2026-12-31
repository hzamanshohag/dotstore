
"use client";

import {
  useCallback,
  useEffect,
  useState,
  type FormEvent,
} from "react";

import {
  X,
  CheckCircle2,
  XCircle,
  RefreshCw,
  Percent,
  Phone,
  Plus,
  CreditCard,
  Search,
  Loader2,
  Pencil,
  Trash2,
} from "lucide-react";

import { toast } from "sonner";
import RichTextEditor from "@/app/components/admin/product/RichTextEditor";

// ============================================
// TYPES
// ============================================

interface LocalizedText {
  en: string;
  bn: string;
}

interface PaymentMethod {
  _id: string;
  name: LocalizedText;
  instruction: LocalizedText;
  phone: string;
  sortOrder: number;
  discountPercentage: number;
  status: "active" | "inactive";
  createdAt?: string;
}

interface PaymentMethodForm {
  name: LocalizedText;
  instruction: LocalizedText;
  phone: string;
  sortOrder: number;
  discountPercentage: number;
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

const initialForm: PaymentMethodForm = {
  name: {
    en: "",
    bn: "",
  },
  instruction: {
    en: "",
    bn: "",
  },
  phone: "",
  sortOrder: 0,
  discountPercentage: 0,
  status: "active",
};

// ============================================
// INPUT STYLE
// ============================================

const inputClass =
  "w-full rounded-lg border border-gray-300 bg-white px-3 py-2.5 text-sm text-gray-900 outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-500/10 dark:border-gray-700 dark:bg-gray-800 dark:text-white";

// ============================================
// MAIN COMPONENT
// ============================================

export default function AdminPaymentMethodsPage() {
  const [paymentMethods, setPaymentMethods] = useState<
    PaymentMethod[]
  >([]);

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const [deletingId, setDeletingId] = useState<string | null>(
    null
  );

  const [showForm, setShowForm] = useState(false);

  const [editingMethod, setEditingMethod] =
    useState<PaymentMethod | null>(null);

  const [form, setForm] =
    useState<PaymentMethodForm>(initialForm);

  const [search, setSearch] = useState("");

  // ============================================
  // INITIAL FETCH
  // ============================================

  useEffect(() => {
    let cancelled = false;

    async function loadPaymentMethods() {
      try {
        const response = await fetch(
          "/api/payment-methods/admin",
          { cache: "no-store" }
        );

        const result: ApiResponse<PaymentMethod[]> =
          await response.json();

        if (!response.ok || !result.success) {
          throw new Error(
            result.message || "Failed to fetch payment methods"
          );
        }

        if (!cancelled) {
          setPaymentMethods(result.data || []);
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

    void loadPaymentMethods();

    return () => {
      cancelled = true;
    };
  }, []);

  // ============================================
  // REFRESH
  // ============================================

  const fetchPaymentMethods = useCallback(async () => {
    try {
      const response = await fetch(
        "/api/payment-methods/admin",
        { cache: "no-store" }
      );

      const result: ApiResponse<PaymentMethod[]> =
        await response.json();

      if (!response.ok || !result.success) {
        throw new Error(
          result.message || "Failed to refresh payment methods"
        );
      }

      setPaymentMethods(result.data || []);
    } catch (error) {
      toast.error(
        error instanceof Error
          ? error.message
          : "Failed to refresh payment methods"
      );
    }
  }, []);

  // ============================================
  // FORM HELPERS
  // ============================================

  const openCreateForm = () => {
    setEditingMethod(null);
    setForm(initialForm);
    setShowForm(true);
  };

  const openEditForm = (method: PaymentMethod) => {
    setEditingMethod(method);

    setForm({
      name: {
        en: method.name?.en || "",
        bn: method.name?.bn || "",
      },
      instruction: {
        en: method.instruction?.en || "",
        bn: method.instruction?.bn || "",
      },
      phone: method.phone || "",
      sortOrder: method.sortOrder ?? 0,
      discountPercentage: method.discountPercentage ?? 0,
      status: method.status,
    });

    setShowForm(true);
  };

  const closeForm = () => {
    if (saving) return;

    setShowForm(false);
    setEditingMethod(null);
    setForm(initialForm);
  };

  // ============================================
  // UPDATE LOCALIZED FIELD
  // ============================================

  const updateLocalizedField = (
    field: "name" | "instruction",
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
  // CREATE / UPDATE
  // ============================================

  const handleSubmit = async (
    event: FormEvent<HTMLFormElement>
  ) => {
    event.preventDefault();

    if (!form.name.en.trim() || !form.name.bn.trim()) {
      toast.error(
        "Enter payment method name in both languages"
      );
      return;
    }

    if (
      form.discountPercentage < 0 ||
      form.discountPercentage > 100
    ) {
      toast.error("Discount must be between 0 and 100");
      return;
    }

    try {
      setSaving(true);

      const isEditing = Boolean(editingMethod);

      const response = await fetch(
        isEditing
          ? `/api/payment-methods/${editingMethod?._id}`
          : "/api/payment-methods",
        {
          method: isEditing ? "PATCH" : "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify(form),
        }
      );

      const result: ApiResponse<PaymentMethod> =
        await response.json();

      if (!response.ok || !result.success) {
        throw new Error(
          result.message || "Failed to save payment method"
        );
      }

      toast.success(
        isEditing
          ? "Payment method updated successfully"
          : "Payment method created successfully"
      );

      setShowForm(false);
      setEditingMethod(null);
      setForm(initialForm);

      await fetchPaymentMethods();
    } catch (error) {
      toast.error(
        error instanceof Error
          ? error.message
          : "Failed to save payment method"
      );
    } finally {
      setSaving(false);
    }
  };

  // ============================================
  // DELETE
  // ============================================

  const handleDelete = async (id: string) => {
    const confirmed = window.confirm(
      "Are you sure you want to delete this payment method?"
    );

    if (!confirmed) return;

    try {
      setDeletingId(id);

      const response = await fetch(
        `/api/payment-methods/${id}`,
        { method: "DELETE" }
      );

      const result: ApiResponse<unknown> =
        await response.json();

      if (!response.ok || !result.success) {
        throw new Error(
          result.message || "Failed to delete payment method"
        );
      }

      setPaymentMethods((previous) =>
        previous.filter((method) => method._id !== id)
      );

      toast.success("Payment method deleted successfully");
    } catch (error) {
      toast.error(
        error instanceof Error
          ? error.message
          : "Failed to delete payment method"
      );
    } finally {
      setDeletingId(null);
    }
  };

  // ============================================
  // SEARCH
  // ============================================

  const filteredMethods = paymentMethods.filter((method) => {
    const keyword = search.toLowerCase().trim();

    if (!keyword) return true;

    return (
      method.name.en.toLowerCase().includes(keyword) ||
      method.name.bn.toLowerCase().includes(keyword) ||
      method.phone.toLowerCase().includes(keyword)
    );
  });

  // ============================================
  // STATISTICS
  // ============================================

  const totalMethods = paymentMethods.length;

  const activeMethods = paymentMethods.filter(
    (method) => method.status === "active"
  ).length;

  const inactiveMethods = totalMethods - activeMethods;

  const discountedMethods = paymentMethods.filter(
    (method) => method.discountPercentage > 0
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
            Payment Methods
          </h1>

          <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
            Manage payment options, instructions and discounts.
          </p>
        </div>

        <div className="flex gap-2">
          <button
            type="button"
            onClick={fetchPaymentMethods}
            className="inline-flex items-center gap-2 rounded-lg border border-gray-300 px-4 py-2.5 text-sm font-medium text-gray-700 hover:bg-gray-50 dark:border-gray-700 dark:text-gray-200 dark:hover:bg-gray-800"
          >
            <RefreshCw size={16} />
            Refresh
          </button>

          <button
            type="button"
            onClick={openCreateForm}
            className="inline-flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-blue-700"
          >
            <Plus size={18} />
            Add Payment Method
          </button>
        </div>
      </div>

      {/* STATISTICS */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          title="Total Methods"
          value={totalMethods}
          icon={<CreditCard size={22} />}
        />

        <StatCard
          title="Active Methods"
          value={activeMethods}
          icon={<CheckCircle2 size={22} />}
        />

        <StatCard
          title="Inactive Methods"
          value={inactiveMethods}
          icon={<XCircle size={22} />}
        />

        <StatCard
          title="Discount Methods"
          value={discountedMethods}
          icon={<Percent size={22} />}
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
          placeholder="Search payment methods..."
          className={inputClass + " pl-10"}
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
        ) : filteredMethods.length === 0 ? (
          <div className="flex min-h-64 flex-col items-center justify-center px-4 text-center">
            <CreditCard
              size={42}
              className="mb-3 text-gray-300"
            />

            <h3 className="text-lg font-semibold text-gray-800 dark:text-white">
              No payment methods found
            </h3>

            <p className="mt-1 text-sm text-gray-500">
              Create a payment method or change your search.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[850px] text-left text-sm">
              <thead className="border-b border-gray-200 bg-gray-50 dark:border-gray-800 dark:bg-gray-800/50">
                <tr>
                  <th className="px-5 py-4 font-semibold text-gray-700 dark:text-gray-200">
                    Payment Method
                  </th>

                  <th className="px-5 py-4 font-semibold text-gray-700 dark:text-gray-200">
                    Phone
                  </th>

                  <th className="px-5 py-4 font-semibold text-gray-700 dark:text-gray-200">
                    Discount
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
                {filteredMethods.map((method) => (
                  <tr
                    key={method._id}
                    className="hover:bg-gray-50 dark:hover:bg-gray-800/40"
                  >
                    <td className="px-5 py-4">
                      <p className="font-semibold text-gray-900 dark:text-white">
                        {method.name.en}
                      </p>

                      <p className="mt-1 text-xs text-gray-500">
                        {method.name.bn}
                      </p>
                    </td>

                    <td className="px-5 py-4">
                      <span className="inline-flex items-center gap-2 text-gray-700 dark:text-gray-300">
                        <Phone size={14} />
                        {method.phone || "—"}
                      </span>
                    </td>

                    <td className="px-5 py-4">
                      {method.discountPercentage > 0 ? (
                        <span className="rounded-full bg-green-100 px-2.5 py-1 text-xs font-semibold text-green-700 dark:bg-green-900/30 dark:text-green-400">
                          {method.discountPercentage}% OFF
                        </span>
                      ) : (
                        <span className="text-gray-400">
                          No discount
                        </span>
                      )}
                    </td>

                    <td className="px-5 py-4 text-gray-700 dark:text-gray-300">
                      {method.sortOrder}
                    </td>

                    <td className="px-5 py-4">
                      {method.status === "active" ? (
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
                          onClick={() => openEditForm(method)}
                          className="rounded-lg p-2 text-blue-600 hover:bg-blue-50 dark:hover:bg-blue-900/20"
                          title="Edit"
                        >
                          <Pencil size={16} />
                        </button>

                        <button
                          type="button"
                          onClick={() => handleDelete(method._id)}
                          disabled={deletingId === method._id}
                          className="rounded-lg p-2 text-red-600 hover:bg-red-50 disabled:opacity-50 dark:hover:bg-red-900/20"
                          title="Delete"
                        >
                          {deletingId === method._id ? (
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
        <div className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-black/60 p-4">
          <div className="my-auto w-full max-w-3xl rounded-xl bg-white shadow-xl dark:bg-gray-900">

            {/* MODAL HEADER */}
            <div className="flex items-center justify-between border-b border-gray-200 px-6 py-4 dark:border-gray-800">
              <div>
                <h2 className="text-lg font-bold text-gray-900 dark:text-white">
                  {editingMethod
                    ? "Update Payment Method"
                    : "Create Payment Method"}
                </h2>

                <p className="mt-1 text-xs text-gray-500">
                  Configure your payment method details.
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

            <form onSubmit={handleSubmit}>
              <div className="max-h-[75vh] space-y-5 overflow-y-auto p-6">

                {/* ENGLISH NAME */}
                <FormField
                  label="Payment Name (English)"
                  required
                >
                  <input
                    required
                    value={form.name.en}
                    onChange={(event) =>
                      updateLocalizedField(
                        "name",
                        "en",
                        event.target.value
                      )
                    }
                    placeholder="bKash"
                    className={inputClass}
                  />
                </FormField>

                {/* BANGLA NAME */}
                <FormField
                  label="Payment Name (Bangla)"
                  required
                >
                  <input
                    required
                    value={form.name.bn}
                    onChange={(event) =>
                      updateLocalizedField(
                        "name",
                        "bn",
                        event.target.value
                      )
                    }
                    placeholder="বিকাশ"
                    className={inputClass}
                  />
                </FormField>

                {/* PHONE */}
                <FormField label="Phone Number">
                  <input
                    type="tel"
                    value={form.phone}
                    onChange={(event) =>
                      setForm((previous) => ({
                        ...previous,
                        phone: event.target.value,
                      }))
                    }
                    placeholder="01XXXXXXXXX"
                    className={inputClass}
                  />
                </FormField>

                {/* ENGLISH RICH TEXT INSTRUCTION */}
                <FormField label="Payment Instruction (English)">
                  <RichTextEditor
                    value={form.instruction.en}
                    onChange={(value) =>
                      updateLocalizedField(
                        "instruction",
                        "en",
                        value
                      )
                    }
                    placeholder="Write English payment instructions..."
                  />
                </FormField>

                {/* BANGLA RICH TEXT INSTRUCTION */}
                <FormField label="Payment Instruction (Bangla)">
                  <RichTextEditor
                    value={form.instruction.bn}
                    onChange={(value) =>
                      updateLocalizedField(
                        "instruction",
                        "bn",
                        value
                      )
                    }
                    placeholder="বাংলায় পেমেন্ট করার নিয়ম লিখুন..."
                  />
                </FormField>

                {/* DISCOUNT */}
                <FormField label="Discount Percentage (%)">
                  <input
                    type="number"
                    min="0"
                    max="100"
                    step="0.01"
                    value={form.discountPercentage}
                    onChange={(event) =>
                      setForm((previous) => ({
                        ...previous,
                        discountPercentage: Number(
                          event.target.value
                        ),
                      }))
                    }
                    className={inputClass}
                  />

                  <p className="text-xs text-gray-500">
                    Enter 0 if this payment method has no discount.
                  </p>
                </FormField>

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

              {/* FOOTER */}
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
                    <Loader2
                      size={16}
                      className="animate-spin"
                    />
                  )}

                  {editingMethod
                    ? "Update Payment Method"
                    : "Create Payment Method"}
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
