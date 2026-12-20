import { Plus_Jakarta_Sans } from "next/font/google";
import { Toaster } from "sonner";
import { AuthProvider } from "@/context/AuthContext";
import { BechedawAssistant } from "@/components/ai/BechedawAssistant";
import "./globals.css";

const jakarta = Plus_Jakarta_Sans({
  variable: "--font-jakarta",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700", "800"],
});

export const metadata = {
  title: "Bechedaw.com — Verified Community Buy & Sell Marketplace",
  description:
    "Discover trusted pre-owned electronics, furniture, vehicles, books, and more on Bechedaw.com with verified sellers, moderated listings, and secure Stripe payments.",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en" className={`${jakarta.variable} h-full antialiased`}>
      <body className="min-h-full flex flex-col bg-[#FAF9F6] text-slate-900">
        <AuthProvider>
          {children}
          <BechedawAssistant />
          <Toaster position="top-right" richColors closeButton />
        </AuthProvider>
      </body>
    </html>
  );
}
