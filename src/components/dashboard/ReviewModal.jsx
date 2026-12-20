"use client";

import React, { useState } from "react";
import { Star, Loader2 } from "lucide-react";
import { toast } from "sonner";
import { apiRequest } from "@/lib/api";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { cn } from "@/lib/utils";

export function ReviewModal({ open, onOpenChange, order, onSubmitted }) {
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!order?._id) return;
    if (comment.trim().length < 5) {
      toast.error("Please write at least 5 characters for your review.");
      return;
    }

    setSubmitting(true);
    try {
      await apiRequest("/api/reviews", {
        method: "POST",
        body: {
          orderId: order._id,
          rating,
          comment: comment.trim(),
        },
      });
      toast.success("Thank you! Your review has been published.");
      setComment("");
      setRating(5);
      onOpenChange(false);
      onSubmitted?.();
    } catch (err) {
      toast.error(err.message || "Could not submit review.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Leave a Seller Review</DialogTitle>
          <DialogDescription>
            Share your experience for{" "}
            <strong>
              {order?.listingSnapshot?.title || order?.listingId?.title || "your order"}
            </strong>
            . Each delivered order can be reviewed once.
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <Label>Rating</Label>
            <div className="flex items-center gap-1.5">
              {[1, 2, 3, 4, 5].map((star) => (
                <button
                  key={star}
                  type="button"
                  onClick={() => setRating(star)}
                  className="p-1 cursor-pointer focus:outline-none"
                  aria-label={`Rate ${star} stars`}
                >
                  <Star
                    className={cn(
                      "h-7 w-7 transition-colors",
                      star <= rating
                        ? "fill-amber-400 text-amber-400"
                        : "text-slate-300"
                    )}
                  />
                </button>
              ))}
              <span className="ml-2 text-sm font-semibold text-slate-700">
                {rating} / 5
              </span>
            </div>
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="review-comment">Your Review *</Label>
            <Textarea
              id="review-comment"
              placeholder="Was the item condition accurate? How was shipping & communication?"
              value={comment}
              onChange={(e) => setComment(e.target.value)}
              required
            />
          </div>

          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              onClick={() => onOpenChange(false)}
              disabled={submitting}
            >
              Cancel
            </Button>
            <Button type="submit" disabled={submitting}>
              {submitting ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" /> Submitting...
                </>
              ) : (
                "Submit Review"
              )}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
