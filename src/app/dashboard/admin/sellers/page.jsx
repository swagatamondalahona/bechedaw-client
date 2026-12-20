"use client";

import React, { useEffect, useState, useCallback } from "react";
import {
  CheckCircle2,
  XCircle,
  Ban,
  Eye,
  FileText,
  ExternalLink,
} from "lucide-react";
import { toast } from "sonner";
import { apiRequest } from "@/lib/api";
import { ConfirmDialog } from "@/components/dashboard/ConfirmDialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { NativeSelect } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { cn, formatBDT, formatDate, getStatusBadgeClass } from "@/lib/utils";

export default function AdminManageSellersPage() {
  const [sellers, setSellers] = useState([]);
  const [applications, setApplications] = useState([]);
  const [statusFilter, setStatusFilter] = useState("");
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [selectedSeller, setSelectedSeller] = useState(null);
  const [sellerDetail, setSellerDetail] = useState(null);
  const [banTarget, setBanTarget] = useState(null);
  const [busy, setBusy] = useState(false);

  const loadData = useCallback(async () => {
    setLoading(true);
    try {
      const qs = new URLSearchParams();
      if (statusFilter) qs.set("status", statusFilter);
      if (search.trim()) qs.set("search", search.trim());

      const [sellersRes, appsRes] = await Promise.all([
        apiRequest(`/api/users/admin/sellers?${qs.toString()}`),
        apiRequest("/api/seller-applications/admin?status=pending"),
      ]);
      setSellers(sellersRes.data || []);
      setApplications(appsRes.data || []);
    } catch (err) {
      toast.error(err.message || "Could not load sellers.");
    } finally {
      setLoading(false);
    }
  }, [statusFilter, search]);

  useEffect(() => {
    const t = setTimeout(loadData, 180);
    return () => clearTimeout(t);
  }, [loadData]);

  const handleReviewApp = async (appId, decision) => {
    try {
      const res = await apiRequest(
        `/api/seller-applications/admin/${appId}/review`,
        {
          method: "PATCH",
          body: {
            decision,
            rejectionReason:
              decision === "rejected"
                ? "Application did not meet verification criteria."
                : "",
          },
        }
      );
      toast.success(res.message);
      loadData();
    } catch (err) {
      toast.error(err.message || "Failed to review application.");
    }
  };

  const handleDirectSellerStatus = async (sellerId, sellerStatus) => {
    try {
      const res = await apiRequest(
        `/api/users/admin/sellers/${sellerId}/status`,
        {
          method: "PATCH",
          body: { sellerStatus },
        }
      );
      toast.success(res.message);
      loadData();
    } catch (err) {
      toast.error(err.message || "Could not update seller status.");
    }
  };

  const handleToggleBan = async () => {
    if (!banTarget) return;
    setBusy(true);
    try {
      const res = await apiRequest(`/api/users/admin/users/${banTarget._id}/ban`, {
        method: "PATCH",
      });
      toast.success(res.message);
      setBanTarget(null);
      loadData();
    } catch (err) {
      toast.error(err.message || "Failed to suspend/unban seller.");
    } finally {
      setBusy(false);
    }
  };

  const openSellerDetail = async (seller) => {
    setSelectedSeller(seller);
    setSellerDetail(null);
    try {
      const res = await apiRequest(`/api/users/admin/sellers/${seller._id}`);
      setSellerDetail(res.data);
    } catch (err) {
      toast.error(err.message || "Could not fetch seller details.");
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold text-slate-900">
          Manage Sellers &amp; Verification Queue
        </h1>
        <p className="text-sm text-slate-500">
          Review pending seller applications, approve/reject accounts, suspend sellers, and inspect sales.
        </p>
      </div>

      {/* Pending Applications Queue */}
      {applications.length > 0 && (
        <Card className="border-amber-200 bg-amber-50/40">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-base">
              <FileText className="h-4 w-4 text-amber-700" />
              Pending Seller Applications ({applications.length})
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            {applications.map((app) => (
              <div
                key={app._id}
                className="flex flex-col gap-3 rounded-xl border border-amber-200 bg-white p-4 sm:flex-row sm:items-center sm:justify-between"
              >
                <div className="space-y-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <p className="text-sm font-bold text-slate-900">
                      {app.businessName}
                    </p>
                    <Badge variant="warning">Pending</Badge>
                  </div>
                  <p className="text-xs text-slate-600">
                    Applicant: <strong>{app.userId?.name}</strong> (
                    {app.userId?.email}) • Submitted {formatDate(app.createdAt)}
                  </p>
                  <p className="text-xs text-slate-600">
                    {app.businessDescription}
                  </p>
                  {app.nidOrDocument && (
                    <a
                      href={app.nidOrDocument}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1 text-xs font-semibold text-[#0F766E] hover:underline"
                    >
                      View NID / Document <ExternalLink className="h-3 w-3" />
                    </a>
                  )}
                </div>
                <div className="flex shrink-0 gap-2">
                  <Button
                    size="sm"
                    onClick={() => handleReviewApp(app._id, "approved")}
                  >
                    <CheckCircle2 className="h-3.5 w-3.5" /> Approve
                  </Button>
                  <Button
                    size="sm"
                    variant="destructive"
                    onClick={() => handleReviewApp(app._id, "rejected")}
                  >
                    <XCircle className="h-3.5 w-3.5" /> Reject
                  </Button>
                </div>
              </div>
            ))}
          </CardContent>
        </Card>
      )}

      {/* Filter Bar */}
      <div className="flex flex-col sm:flex-row gap-3">
        <Input
          placeholder="Search sellers by name, email, or shop..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="sm:max-w-xs bg-white"
        />
        <div className="w-full sm:w-48">
          <NativeSelect
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
          >
            <option value="">All Seller Statuses</option>
            <option value="pending">Pending</option>
            <option value="approved">Approved</option>
            <option value="rejected">Rejected</option>
          </NativeSelect>
        </div>
      </div>

      {/* Sellers Table */}
      <Card>
        <CardContent className="p-0">
          {loading ? (
            <div className="p-6 space-y-3">
              {Array.from({ length: 4 }).map((_, i) => (
                <Skeleton key={i} className="h-14 w-full" />
              ))}
            </div>
          ) : sellers.length === 0 ? (
            <p className="py-14 text-center text-sm text-slate-500">
              No sellers match the selected filter.
            </p>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Seller / Store</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Listings</TableHead>
                  <TableHead>Sales</TableHead>
                  <TableHead>Revenue</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {sellers.map((s) => (
                  <TableRow key={s._id}>
                    <TableCell>
                      <p className="font-bold text-slate-900">
                        {s.businessName || s.name}
                      </p>
                      <p className="text-xs text-slate-500">
                        {s.name} • {s.email}
                      </p>
                    </TableCell>
                    <TableCell>
                      <div className="flex flex-wrap gap-1">
                        <span
                          className={cn(
                            "rounded-full border px-2.5 py-0.5 text-xs font-semibold capitalize",
                            getStatusBadgeClass(s.sellerStatus)
                          )}
                        >
                          {s.sellerStatus || "pending"}
                        </span>
                        {s.isBanned && <Badge variant="destructive">Banned</Badge>}
                      </div>
                    </TableCell>
                    <TableCell>{s.listingCount || 0}</TableCell>
                    <TableCell>{s.salesCount || 0}</TableCell>
                    <TableCell className="font-bold text-slate-900">
                      {formatBDT(s.totalRevenue || 0)}
                    </TableCell>
                    <TableCell className="text-right">
                      <div className="flex justify-end gap-1.5 flex-wrap">
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => openSellerDetail(s)}
                        >
                          <Eye className="h-3.5 w-3.5" /> Inspect
                        </Button>
                        {s.sellerStatus !== "approved" && (
                          <Button
                            size="sm"
                            onClick={() =>
                              handleDirectSellerStatus(s._id, "approved")
                            }
                          >
                            Approve
                          </Button>
                        )}
                        {s.sellerStatus === "pending" && (
                          <Button
                            size="sm"
                            variant="destructive"
                            onClick={() =>
                              handleDirectSellerStatus(s._id, "rejected")
                            }
                          >
                            Reject
                          </Button>
                        )}
                        <Button
                          size="sm"
                          variant={s.isBanned ? "outline" : "ghost"}
                          className={
                            s.isBanned ? "" : "text-rose-600 hover:bg-rose-50"
                          }
                          onClick={() => setBanTarget(s)}
                        >
                          <Ban className="h-3.5 w-3.5" />{" "}
                          {s.isBanned ? "Unban" : "Suspend"}
                        </Button>
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>

      {/* Seller Listings & Sales Modal */}
      <Dialog
        open={Boolean(selectedSeller)}
        onOpenChange={(open) => !open && setSelectedSeller(null)}
      >
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>
              {selectedSeller?.businessName || selectedSeller?.name} — Inventory
              &amp; Sales
            </DialogTitle>
          </DialogHeader>
          {!sellerDetail ? (
            <Skeleton className="h-40 w-full" />
          ) : (
            <div className="space-y-5 text-xs">
              <div>
                <p className="font-bold text-slate-900 text-sm mb-2">
                  Listings ({sellerDetail.listings.length})
                </p>
                {sellerDetail.listings.length === 0 ? (
                  <p className="text-slate-500">No listings created.</p>
                ) : (
                  <div className="space-y-1.5 max-h-44 overflow-y-auto">
                    {sellerDetail.listings.map((l) => (
                      <div
                        key={l._id}
                        className="flex items-center justify-between rounded-lg border border-slate-200 p-2.5"
                      >
                        <span className="font-semibold text-slate-800 truncate max-w-[300px]">
                          {l.title}
                        </span>
                        <span className="font-bold">
                          {formatBDT(l.price)} ({l.status})
                        </span>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              <div>
                <p className="font-bold text-slate-900 text-sm mb-2">
                  Sales Orders ({sellerDetail.sales.length})
                </p>
                {sellerDetail.sales.length === 0 ? (
                  <p className="text-slate-500">No sales yet.</p>
                ) : (
                  <div className="space-y-1.5 max-h-44 overflow-y-auto">
                    {sellerDetail.sales.map((o) => (
                      <div
                        key={o._id}
                        className="flex items-center justify-between rounded-lg border border-slate-200 p-2.5"
                      >
                        <span>
                          {o.listingSnapshot?.title} — Buyer: {o.buyerId?.name}
                        </span>
                        <span className="font-bold text-[#0F766E]">
                          {formatBDT(o.amount)} ({o.status})
                        </span>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>

      <ConfirmDialog
        open={Boolean(banTarget)}
        onOpenChange={(open) => !open && setBanTarget(null)}
        title={
          banTarget?.isBanned
            ? `Reinstate ${banTarget?.name}?`
            : `Suspend Seller ${banTarget?.name}?`
        }
        description={
          banTarget?.isBanned
            ? "This seller will be unbanned and regain access."
            : "Suspending this seller blocks login and all protected API actions immediately."
        }
        confirmLabel={banTarget?.isBanned ? "Unban Seller" : "Suspend Seller"}
        variant={banTarget?.isBanned ? "default" : "destructive"}
        onConfirm={handleToggleBan}
        loading={busy}
      />
    </div>
  );
}
