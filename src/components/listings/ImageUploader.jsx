"use client";

import React, { useState } from "react";
import { UploadCloud, Link as LinkIcon, X, Loader2 } from "lucide-react";
import { toast } from "sonner";
import { uploadImageFile } from "@/lib/api";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

export function ImageUploader({
  value = [],
  onChange,
  multiple = false,
  maxImages = 6,
  endpoint = "/api/uploads/image",
  folder = "listings",
  label = "Upload Image",
}) {
  const [uploading, setUploading] = useState(false);
  const [urlInput, setUrlInput] = useState("");

  const images = multiple ? (Array.isArray(value) ? value : []) : value ? [value] : [];

  const handleFileChange = async (e) => {
    const files = Array.from(e.target.files || []);
    if (files.length === 0) return;

    if (multiple && images.length + files.length > maxImages) {
      toast.error(`Maximum ${maxImages} images allowed.`);
      return;
    }

    setUploading(true);
    try {
      const uploadedUrls = [];
      for (const file of files) {
        const url = await uploadImageFile(file, endpoint, folder);
        if (url) uploadedUrls.push(url);
      }

      if (multiple) {
        onChange([...images, ...uploadedUrls]);
      } else {
        onChange(uploadedUrls[0] || "");
      }
      toast.success("Image uploaded successfully.");
    } catch (err) {
      toast.error(
        err.message ||
          "Upload failed. You can also paste a direct image URL below."
      );
    } finally {
      setUploading(false);
      e.target.value = "";
    }
  };

  const handleAddUrl = () => {
    const trimmed = urlInput.trim();
    if (!trimmed) return;
    if (!/^https?:\/\/.+/i.test(trimmed)) {
      toast.error("Please enter a valid http/https image URL.");
      return;
    }
    if (multiple) {
      if (images.length >= maxImages) {
        toast.error(`Maximum ${maxImages} images allowed.`);
        return;
      }
      onChange([...images, trimmed]);
    } else {
      onChange(trimmed);
    }
    setUrlInput("");
  };

  const handleRemove = (idx) => {
    if (multiple) {
      onChange(images.filter((_, i) => i !== idx));
    } else {
      onChange("");
    }
  };

  return (
    <div className="space-y-3">
      <div className="flex flex-col sm:flex-row gap-2">
        <label className="inline-flex items-center justify-center gap-2 rounded-lg border border-dashed border-slate-300 bg-slate-50 px-4 py-2.5 text-sm font-medium text-slate-700 transition-colors hover:border-[#0F766E] hover:bg-teal-50/40 cursor-pointer shrink-0">
          {uploading ? (
            <Loader2 className="h-4 w-4 animate-spin text-[#0F766E]" />
          ) : (
            <UploadCloud className="h-4 w-4 text-[#0F766E]" />
          )}
          <span>{uploading ? "Uploading..." : label}</span>
          <input
            type="file"
            accept="image/*"
            multiple={multiple}
            onChange={handleFileChange}
            disabled={uploading}
            className="hidden"
          />
        </label>

        <div className="flex flex-1 gap-2">
          <div className="relative flex-1">
            <LinkIcon className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <Input
              value={urlInput}
              onChange={(e) => setUrlInput(e.target.value)}
              placeholder="Or paste image URL (https://...)"
              className="pl-9"
              onKeyDown={(e) => {
                if (e.key === "Enter") {
                  e.preventDefault();
                  handleAddUrl();
                }
              }}
            />
          </div>
          <Button type="button" variant="outline" onClick={handleAddUrl}>
            Add
          </Button>
        </div>
      </div>

      {images.length > 0 && (
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3">
          {images.map((src, idx) => (
            <div
              key={`${src}-${idx}`}
              className="group relative aspect-[4/3] overflow-hidden rounded-lg border border-slate-200 bg-slate-100"
            >
              <img
                src={src}
                alt={`Uploaded ${idx + 1}`}
                className="h-full w-full object-cover"
              />
              <button
                type="button"
                onClick={() => handleRemove(idx)}
                className="absolute right-1.5 top-1.5 rounded-full bg-slate-900/75 p-1 text-white opacity-90 hover:bg-rose-600 cursor-pointer"
                aria-label="Remove image"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
