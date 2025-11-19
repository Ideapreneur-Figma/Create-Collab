"use client";

import { useRouter } from "next/navigation";
import { useEffect } from "react";

import { AuthGuard } from "@/components/auth-guard";
import { ModeratorGuard } from "@/components/moderator-guard";

function ModeratorPageContent() {
  const router = useRouter();

  useEffect(() => {
    router.push("/moderator/dashboard");
  }, [router]);

  return null;
}

export default function ModeratorPage() {
  return (
    <AuthGuard>
      <ModeratorGuard>
        <ModeratorPageContent />
      </ModeratorGuard>
    </AuthGuard>
  );
}
