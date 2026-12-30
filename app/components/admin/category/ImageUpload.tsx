
"use client";

import { useRef, useState } from "react";
import Image from "next/image";
import { UploadCloud, X, Loader2 } from "lucide-react";

interface ImageUploadProps {
  value?: string;
  onChange: (url: string, publicId: string) => void;
}

interface UploadResponse {
  success: boolean;
  message?: string;
  data?: {
    url: string;
    publicId: string;
  };
}

export default function ImageUpload({
  value,
  onChange,
}: ImageUploadProps) {
  const inputRef = useRef<HTMLInputElement>(null);

  const [preview, setPreview] = useState(value || "");
  const [loading, setLoading] = useState(false);
  const [dragging, setDragging] = useState(false);
  const [error, setError] = useState("");

  const handleUpload = async (file?: File) => {
    if (!file || loading) return;

    setError("");

    if (!file.type.startsWith("image/")) {
      setError("Please select a valid image.");
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      setError("Image must be smaller than 5MB.");
      return;
    }

    const localPreview = URL.createObjectURL(file);

    setPreview(localPreview);
    setLoading(true);

    try {
      const formData = new FormData();
      formData.append("image", file);

      const response = await fetch("/api/upload/category", {
        method: "POST",
        body: formData,
        credentials: "include",
      });

      const result: UploadResponse = await response.json();

      if (!response.ok || !result.success || !result.data) {
        throw new Error(result.message || "Image upload failed.");
      }

      setPreview(result.data.url);
      onChange(result.data.url, result.data.publicId);
    } catch (err) {
      setPreview(value || "");

      setError(
        err instanceof Error
          ? err.message
          : "Image upload failed."
      );
    } finally {
      URL.revokeObjectURL(localPreview);
      setLoading(false);

      if (inputRef.current) {
        inputRef.current.value = "";
      }
    }
  };

  const handleRemove = () => {
    setPreview("");
    setError("");
    onChange("", "");

    if (inputRef.current) {
      inputRef.current.value = "";
    }
  };

  return (
    <div className="w-full space-y-3">
      <input
        ref={inputRef}
        type="file"
        accept="image/png,image/jpeg,image/webp,image/gif"
        className="hidden"
        onChange={(e) => handleUpload(e.target.files?.[0])}
      />

      {preview ? (
        <div className="relative w-full max-w-sm overflow-hidden rounded-xl border bg-muted">
          <div className="relative aspect-video w-full">
            <Image
              src={preview}
              alt="Category preview"
              fill
              unoptimized
              className="object-cover"
            />
          </div>

          {loading && (
            <div className="absolute inset-0 flex items-center justify-center bg-black/50 text-white">
              <Loader2 className="h-7 w-7 animate-spin" />
              <span className="ml-2">Uploading...</span>
            </div>
          )}

          {!loading && (
            <button
              type="button"
              onClick={handleRemove}
              className="absolute right-2 top-2 rounded-full bg-red-500 p-2 text-white hover:bg-red-600"
              aria-label="Remove image"
            >
              <X size={18} />
            </button>
          )}
        </div>
      ) : (
        <div
          onDragOver={(e) => {
            e.preventDefault();
            setDragging(true);
          }}
          onDragLeave={() => setDragging(false)}
          onDrop={(e) => {
            e.preventDefault();
            setDragging(false);
            handleUpload(e.dataTransfer.files?.[0]);
          }}
          onClick={() => {
            if (!loading) inputRef.current?.click();
          }}
          className={`flex min-h-48 cursor-pointer flex-col items-center justify-center rounded-xl border-2 border-dashed p-6 text-center transition ${
            dragging
              ? "border-primary bg-primary/5"
              : "border-muted-foreground/30 hover:border-primary"
          }`}
        >
          {loading ? (
            <Loader2 className="mb-3 h-9 w-9 animate-spin" />
          ) : (
            <UploadCloud className="mb-3 h-9 w-9 text-muted-foreground" />
          )}

          <p className="font-medium">
            {loading
              ? "Uploading image..."
              : "Drag & drop your image here"}
          </p>

          <p className="mt-1 text-sm text-muted-foreground">
            or click to browse files
          </p>

          <p className="mt-3 text-xs text-muted-foreground">
            PNG, JPG, WEBP or GIF · Maximum 5MB
          </p>
        </div>
      )}

      {error && (
        <p className="text-sm text-red-500">{error}</p>
      )}
    </div>
  );
}

