"use client";

import { useState } from "react";
import ImageUpload from "./ImageUpload";

export default function CategoryForm() {
  const [image, setImage] = useState("");
  const [publicId, setPublicId] = useState("");

  const [name, setName] = useState({
    en: "",
    bn: "",
  });

  const [slug, setSlug] = useState({
    en: "",
    bn: "",
  });

  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    try {
      setLoading(true);

      const response = await fetch("/api/categories", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        credentials: "include",
        body: JSON.stringify({
          name,
          slug,
          image,
          parentCategory: null,
          status: "active",
        }),
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.message);
      }

      alert("Category created successfully!");

      setName({ en: "", bn: "" });
      setSlug({ en: "", bn: "" });
      setImage("");
      setPublicId("");
    } catch (error) {
      alert(error instanceof Error ? error.message : "Something went wrong");
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-5">
      <div>
        <label>Category Name (English)</label>
        <input
          className="w-full rounded-lg border p-3"
          value={name.en}
          onChange={(e) => setName({ ...name, en: e.target.value })}
          required
        />
      </div>

      <div>
        <label>Category Name (Bangla)</label>
        <input
          className="w-full rounded-lg border p-3"
          value={name.bn}
          onChange={(e) => setName({ ...name, bn: e.target.value })}
          required
        />
      </div>

      <div>
        <label>English Slug</label>
        <input
          className="w-full rounded-lg border p-3"
          value={slug.en}
          onChange={(e) => setSlug({ ...slug, en: e.target.value })}
          required
        />
      </div>

      <div>
        <label>Bangla Slug</label>
        <input
          className="w-full rounded-lg border p-3"
          value={slug.bn}
          onChange={(e) => setSlug({ ...slug, bn: e.target.value })}
          required
        />
      </div>

      <div>
        <label className="mb-2 block">Category Image</label>

        <ImageUpload
          value={image}
          onChange={(url, id) => {
            setImage(url);
            setPublicId(id);
          }}
        />
      </div>

      <button
        type="submit"
        disabled={loading || !image}
        className="rounded-lg bg-primary px-6 py-3 text-white disabled:opacity-50"
      >
        {loading ? "Creating..." : "Create Category"}
      </button>
    </form>
  );
}
