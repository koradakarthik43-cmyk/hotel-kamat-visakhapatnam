import React from "react";
import { getAdminSession } from "@/lib/auth";
import { ensureSeeded } from "@/lib/seed";
import { AdminLogin } from "@/components/admin/AdminLogin";
import { AdminDashboard } from "@/components/admin/AdminDashboard";

export const dynamic = "force-dynamic";

export default async function AdminPage() {
  ensureSeeded();
  const session = await getAdminSession();

  if (!session) {
    return <AdminLogin />;
  }

  return <AdminDashboard username={session.username} />;
}
