"use client";

import React, { useEffect, useState } from "react";
import { Save, Loader2 } from "lucide-react";
import { toast } from "sonner";
import { useAuth } from "@/context/AuthContext";
import { apiRequest } from "@/lib/api";
import { ImageUploader } from "@/components/listings/ImageUploader";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export function ProfileSettingsForm({ showBusinessFields = false }) {
  const { user, refreshProfile } = useAuth();
  const [form, setForm] = useState({
    name: "",
    profileImage: "",
    phone: "",
    address: "",
    businessName: "",
    businessDescription: "",
  });
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (user) {
      setForm({
        name: user.name || "",
        profileImage: user.profileImage || user.image || "",
        phone: user.phone || "",
        address: user.address || "",
        businessName: user.businessName || "",
        businessDescription: user.businessDescription || "",
      });
    }
  }, [user]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.name.trim()) {
      toast.error("Name cannot be empty.");
      return;
    }

    setSaving(true);
    try {
      const payload = {
        name: form.name.trim(),
        profileImage: form.profileImage.trim(),
        phone: form.phone.trim(),
        address: form.address.trim(),
      };
      if (showBusinessFields) {
        payload.businessName = form.businessName.trim();
        payload.businessDescription = form.businessDescription.trim();
      }

      await apiRequest("/api/users/me", {
        method: "PATCH",
        body: payload,
      });
      await refreshProfile();
      toast.success("Profile updated successfully.");
    } catch (err) {
      toast.error(err.message || "Could not update profile.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="max-w-2xl space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold text-slate-900">
          {showBusinessFields ? "Seller Profile & Store Info" : "Profile Settings"}
        </h1>
        <p className="text-sm text-slate-500">
          Keep your personal and contact information up to date.
        </p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">Account Details</CardTitle>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <Label htmlFor="prof-name">Full Name *</Label>
                <Input
                  id="prof-name"
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  required
                />
              </div>
              <div className="space-y-1.5">
                <Label>Email Address</Label>
                <Input value={user?.email || ""} disabled className="bg-slate-50" />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <Label htmlFor="prof-phone">Phone Number</Label>
                <Input
                  id="prof-phone"
                  placeholder="+8801XXXXXXXXX"
                  value={form.phone}
                  onChange={(e) => setForm({ ...form, phone: e.target.value })}
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="prof-address">Address</Label>
                <Input
                  id="prof-address"
                  placeholder="Area, City"
                  value={form.address}
                  onChange={(e) => setForm({ ...form, address: e.target.value })}
                />
              </div>
            </div>

            {showBusinessFields && (
              <div className="space-y-4 border-t border-slate-100 pt-4">
                <div className="space-y-1.5">
                  <Label htmlFor="prof-biz">Business / Shop Name</Label>
                  <Input
                    id="prof-biz"
                    value={form.businessName}
                    onChange={(e) =>
                      setForm({ ...form, businessName: e.target.value })
                    }
                  />
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="prof-biz-desc">Business Description</Label>
                  <Textarea
                    id="prof-biz-desc"
                    value={form.businessDescription}
                    onChange={(e) =>
                      setForm({ ...form, businessDescription: e.target.value })
                    }
                  />
                </div>
              </div>
            )}

            <div className="space-y-1.5">
              <Label>Profile Image</Label>
              <ImageUploader
                value={form.profileImage}
                onChange={(url) => setForm({ ...form, profileImage: url })}
                multiple={false}
                folder="avatars"
                label="Upload New Avatar"
              />
            </div>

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
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
