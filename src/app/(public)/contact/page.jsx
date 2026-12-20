"use client";

import React, { useState } from "react";
import { Mail, MapPin, Phone, Clock, Send } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export default function ContactPage() {
  const [form, setForm] = useState({
    name: "",
    email: "",
    subject: "",
    message: "",
  });

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!form.name.trim() || !form.email.trim() || !form.message.trim()) {
      toast.error("Please fill in all required fields.");
      return;
    }
    toast.success(
      "Thank you for reaching out! Our support team will respond within 24 hours."
    );
    setForm({ name: "", email: "", subject: "", message: "" });
  };

  return (
    <div className="mx-auto max-w-6xl px-4 py-14 sm:px-6 lg:px-8">
      <div className="max-w-2xl mb-10">
        <p className="text-xs font-bold uppercase tracking-widest text-[#0F766E]">
          Get in Touch
        </p>
        <h1 className="mt-1 text-3xl font-extrabold tracking-tight text-slate-900">
          Contact Bechedaw.com Support
        </h1>
        <p className="mt-2 text-sm text-slate-600">
          Questions about seller verification, orders, refunds, or partnerships?
          Send us a message anytime.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
        <div className="lg:col-span-5 space-y-4">
          {[
            {
              icon: MapPin,
              title: "Head Office",
              text: "House 24, Road 113, Gulshan-2, Dhaka 1212, Bangladesh",
            },
            {
              icon: Phone,
              title: "Phone Support",
              text: "+880 1711-000-001 (Sat–Thu, 9 AM – 8 PM)",
            },
            {
              icon: Mail,
              title: "Email",
              text: "support@bechedaw.com",
            },
            {
              icon: Clock,
              title: "Seller Verification Desk",
              text: "Most seller & listing applications are reviewed within 12–24 hours.",
            },
          ].map((info) => {
            const Icon = info.icon;
            return (
              <div
                key={info.title}
                className="flex items-start gap-4 rounded-xl border border-slate-200 bg-white p-5 shadow-xs"
              >
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-teal-50 text-[#0F766E]">
                  <Icon className="h-5 w-5" />
                </div>
                <div>
                  <h2 className="text-sm font-bold text-slate-900">
                    {info.title}
                  </h2>
                  <p className="mt-1 text-sm text-slate-600">{info.text}</p>
                </div>
              </div>
            );
          })}
        </div>

        <Card className="lg:col-span-7">
          <CardHeader>
            <CardTitle>Send Us a Message</CardTitle>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <Label htmlFor="c-name">Your Name *</Label>
                  <Input
                    id="c-name"
                    value={form.name}
                    onChange={(e) => setForm({ ...form, name: e.target.value })}
                    placeholder="Full name"
                    required
                  />
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="c-email">Email Address *</Label>
                  <Input
                    id="c-email"
                    type="email"
                    value={form.email}
                    onChange={(e) => setForm({ ...form, email: e.target.value })}
                    placeholder="you@example.com"
                    required
                  />
                </div>
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="c-subject">Subject</Label>
                <Input
                  id="c-subject"
                  value={form.subject}
                  onChange={(e) => setForm({ ...form, subject: e.target.value })}
                  placeholder="Order inquiry, seller application, feedback..."
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="c-message">Message *</Label>
                <Textarea
                  id="c-message"
                  value={form.message}
                  onChange={(e) => setForm({ ...form, message: e.target.value })}
                  placeholder="Tell us how we can help..."
                  className="min-h-[130px]"
                  required
                />
              </div>
              <Button type="submit" size="lg">
                <Send className="h-4 w-4" /> Send Message
              </Button>
            </form>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
