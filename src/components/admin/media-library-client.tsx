"use client";

import React, { useState } from "react";
import { Copy, Loader2, Trash2, Upload } from "lucide-react";
import { Button } from "@/components/ui/button";

interface MediaRow {
  id: string;
  title: string;
  file_name: string;
  public_url: string;
  category: string;
  alt_text: string | null;
}

const CATEGORIES = [
  "all",
  "logos",
  "hero",
  "driver",
  "vehicle",
  "destination",
  "service",
  "graphics",
  "other",
];

export function MediaLibraryClient({
  initialMedia,
}: {
  initialMedia: MediaRow[];
}) {
  const [media, setMedia] = useState<MediaRow[]>(initialMedia);
  const [catFilter, setCatFilter] = useState("all");
  const [search, setSearch] = useState("");
  const [uploadCat, setUploadCat] = useState("hero");
  const [title, setTitle] = useState("");
  const [altText, setAltText] = useState("");
  const [file, setFile] = useState<File | null>(null);
  const [uploading, setUploading] = useState(false);
  const [msg, setMsg] = useState<string | null>(null);

  const handleUpload = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!file) return;
    setUploading(true);
    setMsg(null);
    try {
      const fd = new FormData();
      fd.append("file", file);
      fd.append("category", uploadCat);
      fd.append("title", title || file.name);
      fd.append("alt_text", altText || title || file.name);

      const res = await fetch("/api/admin/media", {
        method: "POST",
        body: fd,
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Upload failed.");
      setMedia((prev) => [data.media, ...prev]);
      setFile(null);
      setTitle("");
      setAltText("");
      setMsg("Image uploaded to Supabase Storage.");
    } catch (err) {
      setMsg(err instanceof Error ? err.message : "Upload error.");
    } finally {
      setUploading(false);
    }
  };

  const handleDelete = async (id: string) => {
    setMsg(null);
    const res = await fetch("/api/admin/media", {
      method: "DELETE",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id }),
    });
    const data = await res.json();
    if (!res.ok) {
      setMsg(data.error || "Cannot delete image.");
      return;
    }
    setMedia((prev) => prev.filter((m) => m.id !== id));
  };

  const visible = media.filter((m) => {
    if (catFilter !== "all" && m.category !== catFilter) return false;
    const q = search.trim().toLowerCase();
    if (!q) return true;
    return m.title.toLowerCase().includes(q) || m.file_name.toLowerCase().includes(q);
  });

  return (
    <div className="space-y-6">
      <form
        onSubmit={handleUpload}
        className="rounded-xl border border-[#E5E7EB] bg-white p-5 space-y-4"
      >
        <h2 className="text-base font-bold text-[#171717]">
          Upload Photograph (JPEG, PNG, WebP · Max 5MB)
        </h2>
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-4">
          <input
            type="file"
            accept="image/jpeg,image/png,image/webp"
            required
            onChange={(e) => setFile(e.target.files?.[0] ?? null)}
            className="h-11 rounded-lg border border-[#E5E7EB] p-2 text-xs"
          />
          <select
            value={uploadCat}
            onChange={(e) => setUploadCat(e.target.value)}
            className="h-11 rounded-lg border border-[#E5E7EB] px-3 text-sm"
          >
            {CATEGORIES.filter((c) => c !== "all").map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>
          <input
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Title (e.g. Mudipu Auto Hero)"
            className="h-11 rounded-lg border border-[#E5E7EB] px-3 text-sm"
          />
          <input
            type="text"
            value={altText}
            onChange={(e) => setAltText(e.target.value)}
            placeholder="Alt text description"
            className="h-11 rounded-lg border border-[#E5E7EB] px-3 text-sm"
          />
        </div>
        {msg && <p className="text-xs font-medium text-[#171717]">{msg}</p>}
        <Button type="submit" variant="brand" disabled={uploading}>
          {uploading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Upload className="h-4 w-4" />}
          <span>Upload Image</span>
        </Button>
      </form>

      {/* Filters */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap gap-1.5">
          {CATEGORIES.map((c) => (
            <button
              key={c}
              type="button"
              onClick={() => setCatFilter(c)}
              className={`h-9 rounded-lg border px-3 text-xs font-semibold capitalize cursor-pointer ${
                catFilter === c
                  ? "border-[#171717] bg-[#171717] text-white"
                  : "border-[#E5E7EB] bg-white text-[#171717]"
              }`}
            >
              {c}
            </button>
          ))}
        </div>
        <input
          type="text"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search media..."
          className="h-9 rounded-lg border border-[#E5E7EB] bg-white px-3 text-xs"
        />
      </div>

      {/* Grid */}
      {visible.length === 0 ? (
        <div className="rounded-xl border border-[#E5E7EB] bg-white p-8 text-center text-sm text-[#667085]">
          No media files uploaded yet.
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {visible.map((m) => (
            <div
              key={m.id}
              className="overflow-hidden rounded-xl border border-[#E5E7EB] bg-white flex flex-col"
            >
              <img
                src={m.public_url}
                alt={m.alt_text || m.title}
                className="aspect-[4/3] w-full object-cover bg-[#F6F7F8]"
              />
              <div className="p-3 space-y-2 flex-1 flex flex-col justify-between">
                <div>
                  <div className="truncate text-sm font-semibold text-[#171717]">
                    {m.title}
                  </div>
                  <div className="text-[11px] capitalize text-[#667085]">
                    {m.category}
                  </div>
                </div>
                <div className="flex items-center justify-between pt-2 border-t border-[#E5E7EB]">
                  <button
                    type="button"
                    onClick={() => {
                      navigator.clipboard?.writeText(m.public_url);
                      setMsg("Image URL copied!");
                    }}
                    className="inline-flex items-center gap-1 text-xs font-semibold text-[#171717] cursor-pointer"
                  >
                    <Copy className="h-3.5 w-3.5" />
                    <span>Copy URL</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDelete(m.id)}
                    aria-label="Delete image"
                    className="text-[#667085] hover:text-red-600 cursor-pointer"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
