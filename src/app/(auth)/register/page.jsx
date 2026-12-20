"use client";

import React, { useState, Suspense } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import {
  ShoppingBag,
  Store,
  Eye,
  EyeOff,
  Loader2,
  CheckCircle2,
  UserPlus,
} from "lucide-react";
import { toast } from "sonner";
import { authClient } from "@/lib/auth-client";
import { useAuth } from "@/context/AuthContext";
import { BrandLogo } from "@/components/layout/BrandLogo";
import { ImageUploader } from "@/components/listings/ImageUploader";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
} from "@/components/ui/card";
import { cn } from "@/lib/utils";

function RegisterFormContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const initialIntent = searchParams.get("role") === "seller" ? "seller" : "user";
  const { refreshProfile } = useAuth();

  const [role, setRole] = useState(initialIntent);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [profileImage, setProfileImage] = useState("");
  const [businessName, setBusinessName] = useState("");
  const [businessDescription, setBusinessDescription] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");

  const hasMinLen = password.length >= 6;
  const hasUpper = /[A-Z]/.test(password);
  const hasLower = /[a-z]/.test(password);
  const passwordValid = hasMinLen && hasUpper && hasLower;

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorMsg("");

    if (!name.trim() || name.trim().length < 2) {
      setErrorMsg("Please enter your full name (at least 2 characters).");
      return;
    }
    if (!email.trim() || !email.includes("@")) {
      setErrorMsg("Please enter a valid email address.");
      return;
    }
    if (!passwordValid) {
      setErrorMsg(
        "Password must be at least 6 characters with at least one uppercase and one lowercase letter."
      );
      return;
    }
    if (role === "seller" && !businessName.trim()) {
      setErrorMsg("Please provide your shop or business name.");
      return;
    }

    setSubmitting(true);
    try {
      const { error } = await authClient.signUp.email({
        name: name.trim(),
        email: email.trim().toLowerCase(),
        password,
        image: profileImage || undefined,
        profileImage: profileImage || "",
        role,
        businessName: role === "seller" ? businessName.trim() : "",
        businessDescription: role === "seller" ? businessDescription.trim() : "",
      });

      if (error) {
        const msg =
          error.message || "Registration failed. Email may already be in use.";
        setErrorMsg(msg);
        toast.error(msg);
        return;
      }

      await refreshProfile();

      if (role === "seller") {
        toast.success(
          "Seller account created! Your application is pending admin approval."
        );
        router.push("/dashboard/seller");
      } else {
        toast.success("Account created! Welcome to Bechedaw.com.");
        router.push("/dashboard/user");
      }
      router.refresh();
    } catch (err) {
      const msg = err?.message || "Something went wrong during registration.";
      setErrorMsg(msg);
      toast.error(msg);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-[#FAF9F6] px-4 py-12">
      <div className="w-full max-w-lg space-y-6">
        <div className="flex justify-center">
          <BrandLogo />
        </div>

        <Card className="shadow-sm">
          <CardHeader className="text-center pb-4">
            <CardTitle className="text-2xl font-extrabold">
              Create Your Account
            </CardTitle>
            <CardDescription>
              Join Bechedaw.com as a Buyer or apply to become a Verified Seller
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-5">
            {errorMsg && (
              <div className="rounded-lg border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-sm text-rose-700">
                {errorMsg}
              </div>
            )}

            {/* Role Selection: Buy or Sell */}
            <div className="space-y-2">
              <Label>How do you want to use Bechedaw.com?</Label>
              <div className="grid grid-cols-2 gap-3">
                <button
                  type="button"
                  onClick={() => setRole("user")}
                  className={cn(
                    "flex flex-col items-start rounded-xl border p-3.5 text-left transition-all cursor-pointer",
                    role === "user"
                      ? "border-[#0F766E] bg-teal-50/70 ring-2 ring-[#0F766E]/20"
                      : "border-slate-200 bg-white hover:border-slate-300"
                  )}
                >
                  <ShoppingBag
                    className={cn(
                      "h-5 w-5 mb-2",
                      role === "user" ? "text-[#0F766E]" : "text-slate-400"
                    )}
                  />
                  <span className="text-sm font-bold text-slate-900">
                    I want to Buy
                  </span>
                  <span className="mt-0.5 text-xs text-slate-500">
                    Active immediately
                  </span>
                </button>

                <button
                  type="button"
                  onClick={() => setRole("seller")}
                  className={cn(
                    "flex flex-col items-start rounded-xl border p-3.5 text-left transition-all cursor-pointer",
                    role === "seller"
                      ? "border-[#0F766E] bg-teal-50/70 ring-2 ring-[#0F766E]/20"
                      : "border-slate-200 bg-white hover:border-slate-300"
                  )}
                >
                  <Store
                    className={cn(
                      "h-5 w-5 mb-2",
                      role === "seller" ? "text-[#0F766E]" : "text-slate-400"
                    )}
                  />
                  <span className="text-sm font-bold text-slate-900">
                    I want to Sell
                  </span>
                  <span className="mt-0.5 text-xs text-slate-500">
                    Verified by Admin first
                  </span>
                </button>
              </div>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <Label htmlFor="name">Full Name *</Label>
                  <Input
                    id="name"
                    placeholder="e.g. Farhana Akter"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    required
                  />
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="email">Email Address *</Label>
                  <Input
                    id="email"
                    type="email"
                    placeholder="you@example.com"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    required
                  />
                </div>
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="password">Password *</Label>
                <div className="relative">
                  <Input
                    id="password"
                    type={showPassword ? "text" : "password"}
                    placeholder="Create a strong password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="pr-10"
                    required
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((s) => !s)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 cursor-pointer"
                  >
                    {showPassword ? (
                      <EyeOff className="h-4 w-4" />
                    ) : (
                      <Eye className="h-4 w-4" />
                    )}
                  </button>
                </div>
                <div className="flex flex-wrap gap-x-4 gap-y-1 pt-1 text-xs">
                  <span
                    className={cn(
                      "inline-flex items-center gap-1",
                      hasMinLen ? "text-emerald-600 font-medium" : "text-slate-400"
                    )}
                  >
                    <CheckCircle2 className="h-3.5 w-3.5" /> 6+ characters
                  </span>
                  <span
                    className={cn(
                      "inline-flex items-center gap-1",
                      hasUpper ? "text-emerald-600 font-medium" : "text-slate-400"
                    )}
                  >
                    <CheckCircle2 className="h-3.5 w-3.5" /> 1 uppercase
                  </span>
                  <span
                    className={cn(
                      "inline-flex items-center gap-1",
                      hasLower ? "text-emerald-600 font-medium" : "text-slate-400"
                    )}
                  >
                    <CheckCircle2 className="h-3.5 w-3.5" /> 1 lowercase
                  </span>
                </div>
              </div>

              {role === "seller" && (
                <div className="space-y-3 rounded-xl border border-amber-200 bg-amber-50/50 p-4">
                  <p className="text-xs font-medium text-amber-800">
                    Seller accounts start in <strong>pending</strong> status and
                    unlock listing tools once approved by an Admin.
                  </p>
                  <div className="space-y-1.5">
                    <Label htmlFor="businessName">Shop / Business Name *</Label>
                    <Input
                      id="businessName"
                      placeholder="e.g. Dhaka Pre-Owned Tech"
                      value={businessName}
                      onChange={(e) => setBusinessName(e.target.value)}
                      required
                    />
                  </div>
                  <div className="space-y-1.5">
                    <Label htmlFor="businessDescription">
                      What will you sell?
                    </Label>
                    <Textarea
                      id="businessDescription"
                      placeholder="Briefly describe the pre-owned products you plan to list..."
                      value={businessDescription}
                      onChange={(e) => setBusinessDescription(e.target.value)}
                      className="min-h-[72px]"
                    />
                  </div>
                </div>
              )}

              <div className="space-y-1.5">
                <Label>Profile Image (Optional)</Label>
                <ImageUploader
                  value={profileImage}
                  onChange={setProfileImage}
                  multiple={false}
                  endpoint="/api/uploads/avatar"
                  folder="avatars"
                  label="Upload Photo"
                />
              </div>

              <Button
                type="submit"
                className="w-full"
                size="lg"
                disabled={submitting}
              >
                {submitting ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" /> Creating
                    Account...
                  </>
                ) : (
                  <>
                    <UserPlus className="h-4 w-4" />{" "}
                    {role === "seller"
                      ? "Register as Seller"
                      : "Create Buyer Account"}
                  </>
                )}
              </Button>
            </form>

            <p className="text-center text-sm text-slate-600">
              Already have an account?{" "}
              <Link
                href="/login"
                className="font-semibold text-[#0F766E] hover:underline"
              >
                Sign in
              </Link>
            </p>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

export default function RegisterPage() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-screen items-center justify-center">
          <Loader2 className="h-6 w-6 animate-spin text-[#0F766E]" />
        </div>
      }
    >
      <RegisterFormContent />
    </Suspense>
  );
}
