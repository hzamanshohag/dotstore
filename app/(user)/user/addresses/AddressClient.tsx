
"use client";

import { useEffect, useState } from "react";
import {
  MapPin,
  Save,
  Loader2,
  Clock,
  Pencil,
} from "lucide-react";
import { toast } from "sonner";

type Props = {
  userId: string;
};

export default function AddressClient({ userId }: Props) {
  const [address, setAddress] = useState("");
  const [savedAddress, setSavedAddress] = useState("");
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);

  // ============================================
  // FETCH USER ADDRESS
  // ============================================

  useEffect(() => {
    const fetchAddress = async () => {
      try {
        const response = await fetch(`/api/users/${userId}`, {
          method: "GET",
          credentials: "include",
          cache: "no-store",
        });

        const result = await response.json();

        if (!response.ok || !result.success) {
          throw new Error(result.message || "Failed to load address.");
        }

        const currentAddress = result.data?.deliveryAddress || "";

        setSavedAddress(currentAddress);
        setAddress(currentAddress);
      } catch (error) {
        toast.error(
          error instanceof Error
            ? error.message
            : "Failed to load address."
        );
      } finally {
        setIsLoading(false);
      }
    };

    fetchAddress();
  }, [userId]);

  // ============================================
  // UPDATE USER ADDRESS
  // ============================================

  const handleSave = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    const trimmedAddress = address.trim();

    if (!trimmedAddress) {
      toast.error("Please enter your delivery address.");
      return;
    }

    if (trimmedAddress === savedAddress) {
      toast.info("No changes to update.");
      return;
    }

    try {
      setIsSaving(true);

      // Your existing PATCH API accepts FormData
      const formData = new FormData();

      formData.append("deliveryAddress", trimmedAddress);

      const response = await fetch(`/api/users/${userId}`, {
        method: "PATCH",
        credentials: "include",
        body: formData,
      });

      const result = await response.json();

      if (!response.ok || !result.success) {
        throw new Error(result.message || "Failed to update address.");
      }

      const updatedAddress =
        result.data?.deliveryAddress ?? trimmedAddress;

      setSavedAddress(updatedAddress);
      setAddress(updatedAddress);

      toast.success("Delivery address updated successfully.");
    } catch (error) {
      toast.error(
        error instanceof Error
          ? error.message
          : "Something went wrong."
      );
    } finally {
      setIsSaving(false);
    }
  };

  // ============================================
  // LOADING
  // ============================================

  if (isLoading) {
    return (
      <div className="flex min-h-[350px] items-center justify-center">
        <Loader2 size={30} className="animate-spin text-brand" />
      </div>
    );
  }

  // ============================================
  // UI
  // ============================================

  return (
    <div className="space-y-6">

      {/* HEADER */}
      <div>
        <div className="flex items-center gap-2">
          <MapPin size={24} className="text-brand" />

          <h1 className="text-2xl font-bold text-main">
            Delivery Address
          </h1>
        </div>

        <p className="mt-2 text-sm text-secondary">
          View and manage your wholesale delivery address.
        </p>
      </div>

      {/* PREVIOUS ADDRESS */}
      <div className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-5 shadow-sm sm:p-6">

        <div className="mb-5 flex items-center justify-between gap-3">

          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[var(--primary-light)] text-brand">
              <Clock size={21} />
            </div>

            <div>
              <h2 className="font-bold text-main">
                Previously Saved Address
              </h2>

              <p className="text-xs text-secondary">
                Your existing delivery location
              </p>
            </div>
          </div>

          {savedAddress && (
            <span className="rounded-full bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-600">
              Saved
            </span>
          )}

        </div>

        {savedAddress ? (
          <div className="rounded-xl border border-[var(--border)] bg-[var(--background)] p-4">
            <div className="flex items-start gap-3">
              <MapPin
                size={20}
                className="mt-1 shrink-0 text-brand"
              />

              <p className="whitespace-pre-wrap break-words text-sm leading-7 text-main">
                {savedAddress}
              </p>
            </div>
          </div>
        ) : (
          <div className="rounded-xl border border-dashed border-[var(--border)] bg-[var(--background)] px-4 py-8 text-center">

            <MapPin
              size={30}
              className="mx-auto text-secondary"
            />

            <p className="mt-3 text-sm font-semibold text-main">
              No Previous Address
            </p>

            <p className="mt-1 text-xs text-secondary">
              You haven&apos;t saved a delivery address yet.
            </p>

          </div>
        )}

      </div>

      {/* UPDATE ADDRESS */}
      <div className="max-w-2xl rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-5 shadow-sm sm:p-7">

        <div className="mb-6 flex items-center gap-3">

          <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[var(--primary-light)] text-brand">
            <Pencil size={21} />
          </div>

          <div>
            <h2 className="font-bold text-main">
              Update Delivery Address
            </h2>

            <p className="text-xs text-secondary">
              Change your current delivery location.
            </p>
          </div>

        </div>

        <form onSubmit={handleSave} className="space-y-5">

          <div>
            <label
              htmlFor="deliveryAddress"
              className="mb-2 block text-sm font-semibold text-main"
            >
              Delivery Address
            </label>

            <textarea
              id="deliveryAddress"
              name="deliveryAddress"
              rows={5}
              value={address}
              onChange={(e) => setAddress(e.target.value)}
              placeholder="Enter your complete delivery address..."
              maxLength={500}
              required
              className="w-full resize-none rounded-xl border border-[var(--border)] bg-[var(--background)] px-4 py-3 text-sm text-main outline-none transition focus:border-brand"
            />

            <div className="mt-2 flex justify-between text-xs text-secondary">
              <span>
                Enter your complete delivery location.
              </span>

              <span>{address.length}/500</span>
            </div>
          </div>

          <div className="flex flex-col gap-3 border-t border-[var(--border)] pt-5 sm:flex-row sm:items-center sm:justify-between">

            <button
              type="button"
              onClick={() => setAddress(savedAddress)}
              disabled={isSaving}
              className="text-sm font-semibold text-secondary hover:text-brand disabled:opacity-50"
            >
              Reset to Previous Address
            </button>

            <button
              type="submit"
              disabled={
                isSaving ||
                !address.trim() ||
                address.trim() === savedAddress
              }
              className="flex items-center justify-center gap-2 rounded-xl bg-brand px-6 py-3 text-sm font-semibold text-white transition hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-50"
            >
              {isSaving ? (
                <Loader2 size={18} className="animate-spin" />
              ) : (
                <Save size={18} />
              )}

              {isSaving ? "Updating..." : "Update Address"}
            </button>

          </div>

        </form>
      </div>

    </div>
  );
}
