"use client";

import React, { useEffect, useState, useCallback } from "react";
import { Search, Ban, CheckCircle2, ArrowUpCircle, Eye } from "lucide-react";
import { toast } from "sonner";
import { apiRequest } from "@/lib/api";
import { ConfirmDialog } from "@/components/dashboard/ConfirmDialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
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
import { formatBDT, formatDate, getInitials } from "@/lib/utils";

export default function AdminManageUsersPage() {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [selectedUser, setSelectedUser] = useState(null);
  const [userDetails, setUserDetails] = useState(null);
  const [confirmAction, setConfirmAction] = useState(null);
  const [busy, setBusy] = useState(false);

  const loadUsers = useCallback(async () => {
    setLoading(true);
    try {
      const qs = search.trim() ? `?search=${encodeURIComponent(search.trim())}` : "";
      const res = await apiRequest(`/api/users/admin/users${qs}`);
      setUsers(res.data || []);
    } catch (err) {
      toast.error(err.message || "Could not load users.");
    } finally {
      setLoading(false);
    }
  }, [search]);

  useEffect(() => {
    const t = setTimeout(loadUsers, 200);
    return () => clearTimeout(t);
  }, [loadUsers]);

  const openDetails = async (user) => {
    setSelectedUser(user);
    setUserDetails(null);
    try {
      const res = await apiRequest(`/api/users/admin/users/${user._id}`);
      setUserDetails(res.data);
    } catch (err) {
      toast.error(err.message || "Could not load user orders.");
    }
  };

  const handleConfirm = async () => {
    if (!confirmAction) return;
    setBusy(true);
    try {
      const { type, user } = confirmAction;
      if (type === "ban") {
        const res = await apiRequest(`/api/users/admin/users/${user._id}/ban`, {
          method: "PATCH",
        });
        toast.success(res.message);
      } else if (type === "promote") {
        const res = await apiRequest(
          `/api/users/admin/users/${user._id}/promote`,
          { method: "PATCH" }
        );
        toast.success(res.message);
      }
      setConfirmAction(null);
      loadUsers();
    } catch (err) {
      toast.error(err.message || "Action failed.");
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900">
            Manage Users (Buyers)
          </h1>
          <p className="text-sm text-slate-500">
            Search buyer accounts, view order histories, ban/unban, or promote users to sellers.
          </p>
        </div>
        <div className="relative w-full sm:w-72">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <Input
            placeholder="Search by name or email..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="pl-9 bg-white"
          />
        </div>
      </div>

      <Card>
        <CardContent className="p-0">
          {loading ? (
            <div className="p-6 space-y-3">
              {Array.from({ length: 4 }).map((_, i) => (
                <Skeleton key={i} className="h-14 w-full" />
              ))}
            </div>
          ) : users.length === 0 ? (
            <p className="py-14 text-center text-sm text-slate-500">
              No buyer accounts found.
            </p>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>User</TableHead>
                  <TableHead>Orders</TableHead>
                  <TableHead>Total Spent</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Joined</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {users.map((u) => (
                  <TableRow key={u._id}>
                    <TableCell>
                      <div className="flex items-center gap-3">
                        <Avatar className="h-9 w-9">
                          <AvatarImage src={u.profileImage} alt={u.name} />
                          <AvatarFallback>{getInitials(u.name)}</AvatarFallback>
                        </Avatar>
                        <div>
                          <p className="font-semibold text-slate-900">{u.name}</p>
                          <p className="text-xs text-slate-500">{u.email}</p>
                        </div>
                      </div>
                    </TableCell>
                    <TableCell className="font-medium">{u.orderCount || 0}</TableCell>
                    <TableCell className="font-bold text-slate-900">
                      {formatBDT(u.totalSpent || 0)}
                    </TableCell>
                    <TableCell>
                      <Badge variant={u.isBanned ? "destructive" : "success"}>
                        {u.isBanned ? "Banned" : "Active"}
                      </Badge>
                    </TableCell>
                    <TableCell className="text-xs text-slate-500">
                      {formatDate(u.createdAt)}
                    </TableCell>
                    <TableCell className="text-right">
                      <div className="flex justify-end gap-1.5 flex-wrap">
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => openDetails(u)}
                        >
                          <Eye className="h-3.5 w-3.5" /> Details
                        </Button>
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() =>
                            setConfirmAction({ type: "promote", user: u })
                          }
                        >
                          <ArrowUpCircle className="h-3.5 w-3.5 text-[#0F766E]" />
                          Promote
                        </Button>
                        <Button
                          size="sm"
                          variant={u.isBanned ? "outline" : "destructive"}
                          onClick={() =>
                            setConfirmAction({ type: "ban", user: u })
                          }
                        >
                          {u.isBanned ? (
                            <>
                              <CheckCircle2 className="h-3.5 w-3.5" /> Unban
                            </>
                          ) : (
                            <>
                              <Ban className="h-3.5 w-3.5" /> Ban
                            </>
                          )}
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

      {/* User Orders Modal */}
      <Dialog
        open={Boolean(selectedUser)}
        onOpenChange={(open) => !open && setSelectedUser(null)}
      >
        <DialogContent className="max-w-xl">
          <DialogHeader>
            <DialogTitle>{selectedUser?.name} — Details &amp; Orders</DialogTitle>
          </DialogHeader>
          {!userDetails ? (
            <Skeleton className="h-32 w-full" />
          ) : (
            <div className="space-y-4 text-sm">
              <div className="grid grid-cols-2 gap-2 rounded-lg bg-slate-50 p-3 text-xs">
                <p>
                  <strong>Email:</strong> {userDetails.user.email}
                </p>
                <p>
                  <strong>Phone:</strong> {userDetails.user.phone || "—"}
                </p>
                <p className="col-span-2">
                  <strong>Address:</strong> {userDetails.user.address || "—"}
                </p>
              </div>
              <div>
                <p className="font-bold text-slate-900 mb-2">
                  Order History ({userDetails.orders.length})
                </p>
                {userDetails.orders.length === 0 ? (
                  <p className="text-xs text-slate-500">No orders placed.</p>
                ) : (
                  <div className="space-y-2 max-h-60 overflow-y-auto">
                    {userDetails.orders.map((o) => (
                      <div
                        key={o._id}
                        className="flex items-center justify-between rounded-lg border border-slate-200 p-2.5 text-xs"
                      >
                        <div>
                          <p className="font-semibold text-slate-900">
                            {o.listingSnapshot?.title || o.listingId?.title}
                          </p>
                          <p className="text-slate-500">{formatDate(o.createdAt)}</p>
                        </div>
                        <div className="text-right">
                          <p className="font-bold">{formatBDT(o.amount)}</p>
                          <p className="capitalize text-[#0F766E]">{o.status}</p>
                        </div>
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
        open={Boolean(confirmAction)}
        onOpenChange={(open) => !open && setConfirmAction(null)}
        title={
          confirmAction?.type === "promote"
            ? `Promote ${confirmAction?.user?.name} to Verified Seller?`
            : confirmAction?.user?.isBanned
            ? `Unban ${confirmAction?.user?.name}?`
            : `Ban ${confirmAction?.user?.name}?`
        }
        description={
          confirmAction?.type === "promote"
            ? "This user will immediately gain approved Seller status and access to the Seller Dashboard."
            : confirmAction?.user?.isBanned
            ? "This user will regain access to their Bechedaw.com account."
            : "Banned users are blocked from signing in and accessing protected APIs."
        }
        confirmLabel={
          confirmAction?.type === "promote"
            ? "Promote to Seller"
            : confirmAction?.user?.isBanned
            ? "Unban User"
            : "Ban User"
        }
        variant={
          confirmAction?.type === "ban" && !confirmAction?.user?.isBanned
            ? "destructive"
            : "default"
        }
        onConfirm={handleConfirm}
        loading={busy}
      />
    </div>
  );
}
