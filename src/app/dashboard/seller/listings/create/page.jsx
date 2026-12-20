"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowLeft, Loader2, PlusCircle } from "lucide-react";
import { toast } from "sonner";
import { apiRequest } from "@/lib/api";
import { ImageUploader } from "@/components/listings/ImageUploader";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { NativeSelect } from "@/components/ui/select";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";

export default function CreateListingPage() {
  const router = useRouter();
  const [categories, setCategories] = useState([]);
  const [submitting, setSubmitting] = useState(false);

  const [form, setForm] = useState({
    title: "",
    description: "",
    categoryId: "",
    condition: "used",
    price: "",
    location: "Dhaka",
    images: [],
  });

  useEffect(() => {
    apiRequest("/api/categories", { auth: false })
      .then((res) => {
        const list = res.data || [];
        setCategories(list);
        if (list.length > 0) {
          setForm((prev) => ({ ...prev, categoryId: prev.categoryId || list[0]._id }));
        }
      })
      .catch(() => {});
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (form.title.trim().length < 4) {
      toast.error("Title must be at least 4 characters.");
      return;
    }
    if (form.description.trim().length < 15) {
      toast.error("Description must be at least 15 characters.");
      return;
    }
    if (!form.categoryId) {
      toast.error("Please select a category.");
      return;
    }
    if (!form.price || Number(form.price) <= 0) {
      toast.error("Please enter a valid price greater than 0.");
      return;
    }
    if (form.images.length === 0) {
      toast.error("Please upload or add at least one product image.");
      return;
    }

    setSubmitting(true);
    try {
      await apiRequest("/api/listings", {
        method: "POST",
        body: {
          ...form,
          price: Number(form.price),
        },
      });
      toast.success("Listing submitted! It is now pending admin approval.");
      router.push("/dashboard/seller/listings");
    } catch (err) {
      toast.error(err.message || "Could not create listing.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="max-w-3xl space-y-6">
      <div>
        <Link
          href="/dashboard/seller/listings"
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-500 hover:text-[#0F766E] mb-2"
        >
          <ArrowLeft className="h-3.5 w-3.5" /> Back to My Listings
        </Link>
        <h1 className="text-2xl font-extrabold text-slate-900">
          Create New Listing
        </h1>
        <p className="text-sm text-slate-500">
          Submitted listings are reviewed by an Admin before appearing publicly.
        </p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">Product Information</CardTitle>
          <CardDescription>
            Provide clear details and authentic photos to attract buyers faster.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-5">
            <div className="space-y-1.5">
              <Label htmlFor="l-title">Listing Title *</Label>
              <Input
                id="l-title"
                placeholder="e.g. iPhone 13 128GB Midnight - Great Condition"
                value={form.title}
                onChange={(e) => setForm({ ...form, title: e.target.value })}
                required
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <Label htmlFor="l-cat">Category *</Label>
                <NativeSelect
                  id="l-cat"
                  value={form.categoryId}
                  onChange={(e) =>
                    setForm({ ...form, categoryId: e.target.value })
                  }
                  required
                >
                  <option value="">Select Category</option>
                  {categories.map((cat) => (
                    <option key={cat._id} value={cat._id}>
                      {cat.name}
                    </option>
                  ))}
                </NativeSelect>
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="l-cond">Condition *</Label>
                <NativeSelect
                  id="l-cond"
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
                <Label htmlFor="l-price">Price (BDT) *</Label>
                <Input
                  id="l-price"
                  type="number"
                  min={1}
                  placeholder="e.g. 28500"
                  value={form.price}
                  onChange={(e) => setForm({ ...form, price: e.target.value })}
                  required
                />
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="l-loc">Location (City / Area) *</Label>
                <Input
                  id="l-loc"
                  placeholder="e.g. Dhaka, Chattogram, Sylhet"
                  value={form.location}
                  onChange={(e) =>
                    setForm({ ...form, location: e.target.value })
                  }
                  required
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="l-desc">Description *</Label>
              <Textarea
                id="l-desc"
                placeholder="Describe usage history, accessories included, battery health, or any minor wear..."
                value={form.description}
                onChange={(e) =>
                  setForm({ ...form, description: e.target.value })
                }
                className="min-h-[120px]"
                required
              />
            </div>

            <div className="space-y-1.5">
              <Label>Product Images (1–6 photos) *</Label>
              <ImageUploader
                value={form.images}
                onChange={(imgs) => setForm({ ...form, images: imgs })}
                multiple={true}
                maxImages={6}
                folder="listings"
                label="Upload Photos"
              />
            </div>

            <div className="flex items-center gap-3 pt-2">
              <Button type="submit" size="lg" disabled={submitting}>
                {submitting ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" /> Submitting...
                  </>
                ) : (
                  <>
                    <PlusCircle className="h-4 w-4" /> Submit for Approval
                  </>
                )}
              </Button>
              <Button variant="outline" size="lg" asChild>
                <Link href="/dashboard/seller/listings">Cancel</Link>
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
