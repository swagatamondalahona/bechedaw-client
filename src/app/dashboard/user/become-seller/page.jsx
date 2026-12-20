"use client";

import React, { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Store, Clock, CheckCircle2, XCircle, Loader2 } from "lucide-react";
import { toast } from "sonner";
import { apiRequest } from "@/lib/api";
import { useAuth } from "@/context/AuthContext";
import { ImageUploader } from "@/components/listings/ImageUploader";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { formatDateTime } from "@/lib/utils";

export default function BecomeSellerDashboardPage() {
  const router = useRouter();
  const { user, refreshProfile } = useAuth();

  const [application, setApplication] = useState(null);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  const [businessName, setBusinessName] = useState("");
  const [businessDescription, setBusinessDescription] = useState("");
  const [nidOrDocument, setNidOrDocument] = useState("");

  useEffect(() => {
    if (user?.role === "seller" && user?.sellerStatus === "approved") {
      router.replace("/dashboard/seller");
      return;
    }

    apiRequest("/api/seller-applications/me")
      .then((res) => {
        if (res.userRole === "seller" && res.sellerStatus === "approved") {
          router.replace("/dashboard/seller");
          return;
        }
        const app = res.data;
        setApplication(app);
        if (app) {
          setBusinessName(app.businessName || "");
          setBusinessDescription(app.businessDescription || "");
          setNidOrDocument(app.nidOrDocument || "");
        }
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, [user, router]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!businessName.trim() || businessDescription.trim().length < 10) {
      toast.error(
        "Please provide your business name and a description (at least 10 characters)."
      );
      return;
    }
    if (!nidOrDocument.trim()) {
      toast.error("Please upload or provide your NID / verification document.");
      return;
    }

    setSubmitting(true);
    try {
      const res = await apiRequest("/api/seller-applications", {
        method: "POST",
        body: {
          businessName: businessName.trim(),
          businessDescription: businessDescription.trim(),
          nidOrDocument: nidOrDocument.trim(),
        },
      });
      setApplication(res.data);
      toast.success(res.message || "Seller application submitted!");
      await refreshProfile();
    } catch (err) {
      toast.error(err.message || "Could not submit application.");
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return <Skeleton className="h-80 w-full max-w-2xl rounded-xl" />;
  }

  return (
    <div className="max-w-2xl space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold text-slate-900">
          Become a Verified Seller
        </h1>
        <p className="text-sm text-slate-500">
          Upgrade your buyer account to list pre-owned products on Bechedaw.com.
        </p>
      </div>

      {/* Existing Application Status Card */}
      {application && (
        <Card
          className={
            application.status === "approved"
              ? "border-emerald-200 bg-emerald-50/50"
              : application.status === "rejected"
              ? "border-rose-200 bg-rose-50/50"
              : "border-amber-200 bg-amber-50/50"
          }
        >
          <CardContent className="p-5 flex items-start gap-3.5">
            {application.status === "approved" ? (
              <CheckCircle2 className="h-6 w-6 text-emerald-600 shrink-0 mt-0.5" />
            ) : application.status === "rejected" ? (
              <XCircle className="h-6 w-6 text-rose-600 shrink-0 mt-0.5" />
            ) : (
              <Clock className="h-6 w-6 text-amber-600 shrink-0 mt-0.5" />
            )}
            <div className="space-y-1">
              <p className="text-sm font-bold capitalize text-slate-900">
                Application Status: {application.status}
              </p>
              <p className="text-xs text-slate-600">
                Submitted: {formatDateTime(application.createdAt)} • Store:{" "}
                <strong>{application.businessName}</strong>
              </p>
              {application.status === "pending" && (
                <p className="text-xs text-amber-800 pt-1">
                  An administrator is reviewing your verification details. You
                  will be notified as soon as a decision is made.
                </p>
              )}
              {application.status === "rejected" && (
                <p className="text-xs text-rose-700 pt-1">
                  Reason:{" "}
                  {application.rejectionReason ||
                    "Verification details did not meet our requirements. You may resubmit below."}
                </p>
              )}
            </div>
          </CardContent>
        </Card>
      )}

      {(!application || application.status !== "approved") && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-base">
              <Store className="h-4 w-4 text-[#0F766E]" />
              {application?.status === "pending"
                ? "Update Pending Application"
                : application?.status === "rejected"
                ? "Reapply as a Seller"
                : "Seller Application Form"}
            </CardTitle>
            <CardDescription>
              Provide your shop details and a government NID or business
              verification image for admin review.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="space-y-1.5">
                <Label htmlFor="biz-name">Business / Shop Name *</Label>
                <Input
                  id="biz-name"
                  placeholder="e.g. Uttara Pre-Owned Electronics"
                  value={businessName}
                  onChange={(e) => setBusinessName(e.target.value)}
                  required
                />
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="biz-desc">Business Description *</Label>
                <Textarea
                  id="biz-desc"
                  placeholder="Tell us what kind of pre-owned goods you plan to sell and your city..."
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
                  label="Upload NID / Document"
                />
              </div>

              <Button type="submit" size="lg" disabled={submitting}>
                {submitting ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" /> Submitting...
                  </>
                ) : application?.status === "pending" ? (
                  "Update Application"
                ) : (
                  "Submit Seller Application"
                )}
              </Button>
            </form>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
