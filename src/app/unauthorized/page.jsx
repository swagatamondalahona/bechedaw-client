import Link from "next/link";
import { ShieldAlert, ArrowLeft, LogIn } from "lucide-react";
import { Button } from "@/components/ui/button";
import { BrandLogo } from "@/components/layout/BrandLogo";

export default function UnauthorizedPage() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-[#FAF9F6] px-4 py-16 text-center">
      <BrandLogo className="mb-8" />
      <div className="flex h-20 w-20 items-center justify-center rounded-2xl bg-rose-50 text-rose-600 mb-6">
        <ShieldAlert className="h-10 w-10" />
      </div>
      <p className="text-sm font-bold uppercase tracking-widest text-rose-600">
        403 — Access Restricted
      </p>
      <h1 className="mt-2 text-3xl font-extrabold tracking-tight text-slate-900 sm:text-4xl">
        Unauthorized Access
      </h1>
      <p className="mt-3 max-w-md text-sm leading-relaxed text-slate-600">
        You do not have the required role or approval status to view this
        protected page. Please sign in with an authorized account or return to
        the homepage.
      </p>
      <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
        <Button asChild size="lg">
          <Link href="/">
            <ArrowLeft className="h-4 w-4" /> Return to Homepage
          </Link>
        </Button>
        <Button variant="outline" size="lg" asChild>
          <Link href="/login">
            <LogIn className="h-4 w-4" /> Switch Account
          </Link>
        </Button>
      </div>
    </div>
  );
}
