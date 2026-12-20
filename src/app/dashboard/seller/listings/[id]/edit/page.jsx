"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { ArrowLeft, Loader2, Save } from "lucide-react";
import { toast } from "sonner";
import { apiRequest } from "@/lib/api";
import { ImageUploader } from "@/components/listings/ImageUploader";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { NativeSelect } from "@/components/ui/select";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";

export default function EditListingPage() {
  const { id } = useParams();
  const router = useRouter();
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const [form, setForm] = useState({
    title: "",
    description: "",
    categoryId: "",
    condition: "used",
    price: "",
    location: "",
    images: [],
  });

  useEffect(() => {
    Promise.all([
      apiRequest("/api/categories", { auth: false }),
      apiRequest(`/api/listings/${id}`),
    ])
      .then(([catRes, listRes]) => {
        setCategories(catRes.data || []);
        const l = listRes.data;
        setForm({
          title: l.title || "",
          description: l.description || "",
          categoryId: l.categoryId?._id || l.categoryId || "",
          condition: l.condition || "used",
          price: String(l.price || ""),
          location: l.location || "",
          images: l.images || [],
        });
      })
      .catch((err) => {
        toast.error(err.message || "Could not load listing.");
      })
      .finally(() => setLoading(false));
  }, [id]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (form.images.length === 0) {
      toast.error("At least one product image is required.");
      return;
    }

    setSaving(true);
    try {
      await apiRequest(`/api/listings/${id}`, {
        method: "PATCH",
        body: {
          ...form,
          price: Number(form.price),
        },
      });
      toast.success("Listing updated successfully.");
      router.push("/dashboard/seller/listings");
    } catch (err) {
      toast.error(err.message || "Could not update listing.");
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return <Skeleton className="h-96 max-w-3xl rounded-xl" />;
  }

  return (
    <div className="max-w-3xl space-y-6">
      <div>
        <Link
          href="/dashboard/seller/listings"
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-500 hover:text-[#0F766E] mb-2"
        >
          <ArrowLeft className="h-3.5 w-3.5" /> Back to My Listings
        </Link>
        <h1 className="text-2xl font-extrabold text-slate-900">Edit Listing</h1>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">Update Listing Details</CardTitle>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-5">
            <div className="space-y-1.5">
              <Label htmlFor="e-title">Listing Title *</Label>
              <Input
                id="e-title"
                value={form.title}
                onChange={(e) => setForm({ ...form, title: e.target.value })}
                required
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <Label htmlFor="e-cat">Category *</Label>
                <NativeSelect
                  id="e-cat"
                  value={form.categoryId}
                  onChange={(e) =>
                    setForm({ ...form, categoryId: e.target.value })
                  }
                >
                  {categories.map((cat) => (
                    <option key={cat._id} value={cat._id}>
                      {cat.name}
                    </option>
                  ))}
                </NativeSelect>
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="e-cond">Condition *</Label>
                <NativeSelect
                  id="e-cond"
                  value={form.condition}
                  onChange={(e) =>
                    setForm({ ...form, condition: e.target.value })
                  }
                >
                  <option value="new">New</option>
                  <option value="like-new">Like New</option>
                  <option value="used">Used</option>
                  <option value="refurbished">Refurbished</option>
                </NativeSelect>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <Label htmlFor="e-price">Price (BDT) *</Label>
                <Input
                  id="e-price"
                  type="number"
                  min={1}
                  value={form.price}
                  onChange={(e) => setForm({ ...form, price: e.target.value })}
                  required
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="e-loc">Location *</Label>
                <Input
                  id="e-loc"
                  value={form.location}
                  onChange={(e) =>
                    setForm({ ...form, location: e.target.value })
                  }
                  required
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="e-desc">Description *</Label>
              <Textarea
                id="e-desc"
                value={form.description}
                onChange={(e) =>
                  setForm({ ...form, description: e.target.value })
                }
                className="min-h-[120px]"
                required
              />
            </div>

            <div className="space-y-1.5">
              <Label>Product Images *</Label>
              <ImageUploader
                value={form.images}
                onChange={(imgs) => setForm({ ...form, images: imgs })}
                multiple={true}
                maxImages={6}
                folder="listings"
                label="Upload Photos"
              />
            </div>

            <div className="flex gap-3">
              <Button type="submit" disabled={saving}>
                {saving ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" /> Saving...
                  </>
                ) : (
                  <>
                    <Save className="h-4 w-4" /> Save Changes
                  </>
                )}
              </Button>
              <Button variant="outline" asChild>
                <Link href="/dashboard/seller/listings">Cancel</Link>
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
