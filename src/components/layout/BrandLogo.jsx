import Link from "next/link";
import { cn } from "@/lib/utils";

export function BrandLogo({ className, light = false, href = "/" }) {
  const inner = (
    <span className={cn("inline-flex items-center gap-2.5 group", className)}>
      <span
        className={cn(
          "flex h-9 w-9 items-center justify-center rounded-xl shadow-xs transition-transform duration-200 group-hover:scale-105",
          light ? "bg-white text-[#0F766E]" : "bg-[#0F766E] text-white"
        )}
      >
        <svg
          width="20"
          height="20"
          viewBox="0 0 24 24"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          aria-hidden="true"
        >
          <path
            d="M4 7.5C4 6.12 5.12 5 6.5 5H17.5C18.88 5 20 6.12 20 7.5V16.5C20 17.88 18.88 19 17.5 19H6.5C5.12 19 4 17.88 4 16.5V7.5Z"
            stroke="currentColor"
            strokeWidth="2"
          />
          <path
            d="M8.5 9.5H13.5C14.88 9.5 16 10.62 16 12C16 13.38 14.88 14.5 13.5 14.5H8.5V9.5Z"
            fill="currentColor"
            fillOpacity="0.25"
            stroke="currentColor"
            strokeWidth="1.8"
          />
          <circle cx="15.5" cy="8" r="1.2" fill="#F59E0B" />
        </svg>
      </span>
      <span className="flex flex-col leading-none">
        <span
          className={cn(
            "text-lg font-extrabold tracking-tight",
            light ? "text-white" : "text-slate-900"
          )}
        >
          Bechedaw<span className={light ? "text-amber-300" : "text-[#0F766E]"}>.com</span>
        </span>
        <span
          className={cn(
            "text-[10px] font-medium tracking-wide uppercase mt-0.5",
            light ? "text-teal-100" : "text-slate-500"
          )}
        >
          Trusted Marketplace
        </span>
      </span>
    </span>
  );

  if (!href) return inner;
  return <Link href={href}>{inner}</Link>;
}
