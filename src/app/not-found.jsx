import Link from "next/link";
import { Compass, ArrowLeft, Search } from "lucide-react";
import { Button } from "@/components/ui/button";
import { BrandLogo } from "@/components/layout/BrandLogo";

export default function NotFound() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-[#FAF9F6] px-4 py-16 text-center">
      <BrandLogo className="mb-8" />
      <div className="flex h-20 w-20 items-center justify-center rounded-2xl bg-teal-50 text-[#0F766E] mb-6">
        <Compass className="h-10 w-10" />
      </div>
      <p className="text-sm font-bold uppercase tracking-widest text-[#0F766E]">
        Error 404
      </p>
      <h1 className="mt-2 text-3xl font-extrabold tracking-tight text-slate-900 sm:text-4xl">
        Page Not Found
      </h1>
      <p className="mt-3 max-w-md text-sm leading-relaxed text-slate-600">
        The listing or page you&apos;re looking for may have been sold, removed,
        or moved to a different address.
      </p>
      <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
        <Button asChild size="lg">
          <Link href="/">
            <ArrowLeft className="h-4 w-4" /> Back to Homepage
          </Link>
        </Button>
        <Button variant="outline" size="lg" asChild>
          <Link href="/listings">
            <Search className="h-4 w-4" /> Browse Listings
          </Link>
        </Button>
      </div>
    </div>
  );
}
