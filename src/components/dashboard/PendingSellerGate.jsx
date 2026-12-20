"use client";

import React, { useState } from "react";
import Link from "next/link";
import { Clock, XCircle, UploadCloud, Loader2, ArrowRight } from "lucide-react";
import { toast } from "sonner";
import { useAuth } from "@/context/AuthContext";
import { apiRequest } from "@/lib/api";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { ImageUploader } from "@/components/listings/ImageUploader";

export function PendingSellerGate() {
  const { user, refreshProfile } = useAuth();
  const isRejected = user?.sellerStatus === "rejected";
  const app = user?.latestApplication;

  const [businessName, setBusinessName] = useState(
    app?.businessName || user?.businessName || ""
  );
  const [businessDescription, setBusinessDescription] = useState(
    app?.businessDescription || user?.businessDescription || ""
  );
  const [nidOrDocument, setNidOrDocument] = useState(app?.nidOrDocument || "");
  const [saving, setSaving] = useState(false);

  const handleUpdateApplication = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      await apiRequest("/api/seller-applications", {
        method: "POST",
        body: { businessName, businessDescription, nidOrDocument },
      });
      toast.success("Seller verification details submitted for admin review.");
      await refreshProfile();
    } catch (err) {
      toast.error(err.message || "Could not update seller application.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="mx-auto max-w-2xl space-y-6 py-4">
      <Card
        className={
          isRejected
            ? "border-rose-200 bg-rose-50/40"
            : "border-amber-200 bg-amber-50/50"
        }
      >
        <CardContent className="p-6 flex items-start gap-4">
          <div
            className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-xl ${
              isRejected
                ? "bg-rose-100 text-rose-600"
                : "bg-amber-100 text-amber-700"
            }`}
          >
            {isRejected ? (
              <XCircle className="h-6 w-6" />
            ) : (
              <Clock className="h-6 w-6" />
            )}
          </div>
          <div className="space-y-1.5">
            <h1 className="text-xl font-extrabold text-slate-900">
              {isRejected
                ? "Seller Application Rejected"
                : "Seller Account Pending Approval"}
            </h1>
            <p className="text-sm leading-relaxed text-slate-700">
              {isRejected
                ? app?.rejectionReason ||
                  "An administrator did not approve your previous application. You can update your verification details below and resubmit."
                : "Your Seller account is currently awaiting verification by a Bechedaw.com administrator. Once approved, you will unlock listing creation and full seller analytics."}
            </p>
            <div className="pt-2">
              <Button variant="outline" size="sm" asChild>
                <Link href="/listings">
                  Continue Browsing as Buyer <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-base">
            <UploadCloud className="h-4 w-4 text-[#0F766E]" />
            {isRejected
              ? "Resubmit Verification Details"
              : "Complete / Update Verification Document"}
          </CardTitle>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleUpdateApplication} className="space-y-4">
            <div className="space-y-1.5">
              <Label htmlFor="gate-biz">Business / Shop Name *</Label>
              <Input
                id="gate-biz"
                value={businessName}
                onChange={(e) => setBusinessName(e.target.value)}
                required
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="gate-desc">Business Description *</Label>
              <Textarea
                id="gate-desc"
                value={businessDescription}
                onChange={(e) => setBusinessDescription(e.target.value)}
                required
              />
            </div>
            <div className="space-y-1.5">
              <Label>NID / Verification Document *</Label>
              <ImageUploader
                value={nidOrDocument}
                onChange={setNidOrDocument}
                multiple={false}
                folder="documents"
                label="Upload NID Image"
              />
            </div>
            <Button type="submit" disabled={saving}>
              {saving ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" /> Submitting...
                </>
              ) : isRejected ? (
                "Resubmit Application"
              ) : (
                "Save Verification Details"
              )}
            </Button>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
