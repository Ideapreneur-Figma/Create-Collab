"use client";

import { useParams } from "next/navigation";

import { AuthGuard } from "@/components/auth-guard";
import { ModeratorGuard } from "@/components/moderator-guard";
import { ModeratorDashboard } from "@/components/moderator/moderator-dashboard";

function ModeratorSectionContent() {
  const params = useParams();
  const section = params.section as string;

  return <ModeratorDashboard initialSection={section} />;
}

export default function ModeratorSectionPage() {
  return (
    <AuthGuard>
      <ModeratorGuard>
        <ModeratorSectionContent />
      </ModeratorGuard>
    </AuthGuard>
  );
}
