import Link from "next/link";
import { ShieldCheck, Users, Recycle, Sparkles, ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";

export default function AboutPage() {
  return (
    <div className="mx-auto max-w-5xl px-4 py-14 sm:px-6 lg:px-8 space-y-12">
      <div className="max-w-3xl space-y-4">
        <p className="text-xs font-bold uppercase tracking-widest text-[#0F766E]">
          About Bechedaw.com
        </p>
        <h1 className="text-3xl font-extrabold tracking-tight text-slate-900 sm:text-4xl">
          Rebuilding Trust in Community Pre-Owned Commerce
        </h1>
        <p className="text-base leading-relaxed text-slate-600">
          Buying and selling second-hand items through unmoderated social groups
          and informal chats often leads to unverified sellers, misleading item
          conditions, and risky cash handoffs. Bechedaw.com replaces that chaos
          with a structured, accountable, and joyful digital marketplace.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
        {[
          {
            icon: ShieldCheck,
            title: "Verified Seller Onboarding",
            desc: "Every seller submits business details and verification documents reviewed by our admin team before they can publish listings.",
          },
          {
            icon: Users,
            title: "Moderated Community Catalog",
            desc: "Listings enter a moderation queue so buyers browse genuine photos, fair prices, and accurate condition tags.",
          },
          {
            icon: Recycle,
            title: "Sustainable Second-Hand Economy",
            desc: "Giving quality laptops, furniture, bicycles, books, and appliances a second life saves money and reduces waste.",
          },
          {
            icon: Sparkles,
            title: "AI-Assisted Discovery",
            desc: "Bechedaw Assistant helps shoppers find live matching deals based on natural descriptions, budget, and location.",
          },
        ].map((item) => {
          const Icon = item.icon;
          return (
            <div
              key={item.title}
              className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs"
            >
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-teal-50 text-[#0F766E] mb-4">
                <Icon className="h-5 w-5" />
              </div>
              <h2 className="text-lg font-bold text-slate-900">{item.title}</h2>
              <p className="mt-2 text-sm leading-relaxed text-slate-600">
                {item.desc}
              </p>
            </div>
          );
        })}
      </div>

      <div className="rounded-2xl bg-[#0F766E] p-8 text-white flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6">
        <div>
          <h2 className="text-xl font-extrabold">Ready to explore Bechedaw.com?</h2>
          <p className="mt-1 text-sm text-teal-100">
            Browse verified pre-owned goods or register as a seller today.
          </p>
        </div>
        <div className="flex gap-3">
          <Button className="bg-white text-[#0F766E] hover:bg-teal-50" asChild>
            <Link href="/listings">
              Explore Listings <ArrowRight className="h-4 w-4" />
            </Link>
          </Button>
        </div>
      </div>
    </div>
  );
}
