"use client";

import { AuthGuard } from "@/components/auth-guard";
import { DashboardRedirect } from "@/components/dashboard-redirect";

export default function DashboardPage() {
  return (
    <AuthGuard>
      <DashboardRedirect />
    </AuthGuard>
  );
}
