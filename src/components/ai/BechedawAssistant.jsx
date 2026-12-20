"use client";

import React, { useState, useRef, useEffect } from "react";
import Link from "next/link";
import {
  Sparkles,
  X,
  Send,
  Loader2,
  MapPin,
  ArrowUpRight,
  Bot,
} from "lucide-react";
import { apiRequest } from "@/lib/api";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { formatBDT, CONDITION_LABELS } from "@/lib/utils";

const QUICK_PROMPTS = [
  "Used iPhone under 30,000 BDT in Dhaka",
  "Show me furniture in good condition",
  "How does seller approval work?",
  "How are payments kept safe?",
];

export function BechedawAssistant() {
  const [open, setOpen] = useState(false);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [messages, setMessages] = useState([
    {
      role: "assistant",
      content:
        "Hi! I'm Bechedaw Assistant. Tell me what pre-owned item you're looking for (with budget or city), or ask anything about buying, selling, or safe payments!",
      listings: [],
    },
  ]);

  const scrollRef = useRef(null);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages, open, loading]);

  const sendMessage = async (textOverride) => {
    const content = (textOverride ?? input).trim();
    if (!content || loading) return;

    const userMsg = { role: "user", content };
    const updatedHistory = [...messages, userMsg];
    setMessages(updatedHistory);
    setInput("");
    setLoading(true);

    try {
      const historyPayload = updatedHistory
        .slice(-6)
        .map((m) => ({ role: m.role, content: m.content }));

      const res = await apiRequest("/api/ai/chat", {
        method: "POST",
        auth: false,
        body: { message: content, history: historyPayload.slice(0, -1) },
      });

      setMessages((prev) => [
        ...prev,
        {
          role: "assistant",
          content: res.data?.reply || "Here's what I found for you.",
          listings: res.data?.recommendedListings || [],
        },
      ]);
    } catch (err) {
      setMessages((prev) => [
        ...prev,
        {
          role: "assistant",
          content:
            err?.message ||
            "Sorry, I couldn't reach Bechedaw Assistant right now. Please try again shortly.",
          listings: [],
          isError: true,
        },
      ]);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    sendMessage();
  };

  return (
    <div className="fixed bottom-5 right-5 z-50">
      {open ? (
        <div className="flex h-[540px] w-[calc(100vw-2.5rem)] max-w-[400px] flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xl">
          {/* Header */}
          <div className="flex items-center justify-between bg-[#0F766E] px-4 py-3.5 text-white">
            <div className="flex items-center gap-2.5">
              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-white/15">
                <Sparkles className="h-5 w-5 text-amber-300" />
              </div>
              <div>
                <h3 className="text-sm font-bold leading-tight">
                  Bechedaw Assistant
                </h3>
                <p className="text-[11px] text-teal-100">
                  AI Shopping Helper • Live Listings
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setOpen(false)}
              className="rounded-lg p-1.5 text-teal-100 transition-colors hover:bg-white/15 hover:text-white cursor-pointer"
              aria-label="Close Bechedaw Assistant"
            >
              <X className="h-5 w-5" />
            </button>
          </div>

          {/* Messages */}
          <div
            ref={scrollRef}
            className="flex-1 space-y-3.5 overflow-y-auto bg-slate-50/70 p-4"
          >
            {messages.map((msg, idx) => (
              <div
                key={idx}
                className={`flex flex-col ${
                  msg.role === "user" ? "items-end" : "items-start"
                }`}
              >
                <div
                  className={`max-w-[88%] rounded-2xl px-3.5 py-2.5 text-sm leading-relaxed whitespace-pre-wrap ${
                    msg.role === "user"
                      ? "bg-[#0F766E] text-white rounded-br-sm"
                      : msg.isError
                      ? "border border-rose-200 bg-rose-50 text-rose-800 rounded-bl-sm"
                      : "border border-slate-200 bg-white text-slate-800 shadow-2xs rounded-bl-sm"
                  }`}
                >
                  {msg.content}
                </div>

                {/* Grounded Real Listing Cards */}
                {msg.listings && msg.listings.length > 0 && (
                  <div className="mt-2 w-full max-w-[92%] space-y-2">
                    {msg.listings.map((item) => (
                      <Link
                        key={item._id}
                        href={`/listings/${item._id}`}
                        onClick={() => setOpen(false)}
                        className="flex items-center gap-3 rounded-xl border border-slate-200 bg-white p-2.5 shadow-2xs transition-all hover:border-[#0F766E] hover:shadow-sm"
                      >
                        <img
                          src={
                            item.image ||
                            "https://images.unsplash.com/photo-1523275335684-37898b6baf30?auto=format&fit=crop&w=200&q=60"
                          }
                          alt={item.title}
                          className="h-14 w-14 shrink-0 rounded-lg object-cover bg-slate-100"
                        />
                        <div className="min-w-0 flex-1">
                          <p className="truncate text-xs font-semibold text-slate-900">
                            {item.title}
                          </p>
                          <div className="mt-1 flex items-center gap-2">
                            <span className="text-xs font-bold text-[#0F766E]">
                              {formatBDT(item.price)}
                            </span>
                            <Badge variant="secondary" className="text-[10px] px-1.5 py-0">
                              {CONDITION_LABELS[item.condition] || item.condition}
                            </Badge>
                          </div>
                          <p className="mt-0.5 flex items-center gap-1 text-[11px] text-slate-500">
                            <MapPin className="h-3 w-3" /> {item.location}
                          </p>
                        </div>
                        <ArrowUpRight className="h-4 w-4 shrink-0 text-slate-400" />
                      </Link>
                    ))}
                  </div>
                )}
              </div>
            ))}

            {loading && (
              <div className="flex items-center gap-2 rounded-2xl border border-slate-200 bg-white px-3.5 py-2.5 text-xs text-slate-500 w-fit shadow-2xs">
                <Loader2 className="h-3.5 w-3.5 animate-spin text-[#0F766E]" />
                Searching live Bechedaw listings...
              </div>
            )}

            {/* Quick Prompt Suggestions on First Turn */}
            {messages.length === 1 && !loading && (
              <div className="pt-1">
                <p className="mb-2 text-[11px] font-medium uppercase tracking-wider text-slate-400">
                  Try asking
                </p>
                <div className="flex flex-wrap gap-1.5">
                  {QUICK_PROMPTS.map((q) => (
                    <button
                      key={q}
                      type="button"
                      onClick={() => sendMessage(q)}
                      className="rounded-full border border-teal-200 bg-teal-50/70 px-2.5 py-1 text-xs font-medium text-[#0F766E] transition-colors hover:bg-teal-100 cursor-pointer text-left"
                    >
                      {q}
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Input */}
          <form
            onSubmit={handleSubmit}
            className="flex items-center gap-2 border-t border-slate-200 bg-white p-3"
          >
            <Input
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Ask about products, budgets, or rules..."
              disabled={loading}
              className="h-9 text-sm"
            />
            <Button
              type="submit"
              size="icon"
              disabled={loading || !input.trim()}
              aria-label="Send message"
            >
              <Send className="h-4 w-4" />
            </Button>
          </form>
        </div>
      ) : (
        <button
          type="button"
          onClick={() => setOpen(true)}
          className="group flex items-center gap-2.5 rounded-full bg-[#0F766E] px-4 py-3 text-sm font-semibold text-white shadow-lg shadow-teal-900/20 transition-all hover:bg-[#115E59] hover:scale-[1.03] cursor-pointer"
        >
          <Bot className="h-5 w-5 text-amber-300" />
          <span className="hidden sm:inline">Bechedaw AI</span>
        </button>
      )}
    </div>
  );
}
