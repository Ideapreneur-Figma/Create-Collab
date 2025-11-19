"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";

import { useUser } from "@clerk/nextjs";
import { useQuery } from "convex/react";

import { api } from "../../convex/_generated/api";

interface ModeratorGuardProps {
  children: React.ReactNode;
}

export function ModeratorGuard({ children }: ModeratorGuardProps) {
  const { user, isLoaded } = useUser();
  const router = useRouter();
  const [shouldRender, setShouldRender] = useState<boolean | null>(null);

  const hasModeratorAccess = useQuery(
    api.moderators.checkModeratorAccess,
    user?.primaryEmailAddress?.emailAddress
      ? { email: user.primaryEmailAddress.emailAddress }
      : "skip"
  );

  useEffect(() => {
    if (!isLoaded) return;

    if (!user) {
      router.push("/sign-in");
      return;
    }

    if (hasModeratorAccess === undefined) return;

    if (!hasModeratorAccess) {
      router.push("/");
      return;
    }

    setShouldRender(true);
  }, [isLoaded, user, hasModeratorAccess, router]);

  if (!isLoaded || shouldRender === null || hasModeratorAccess === undefined) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <div className="text-center">
          <div className="mx-auto h-8 w-8 animate-spin rounded-full border-b-2 border-gray-900"></div>
          <p className="mt-2 text-gray-600">Verifying access...</p>
        </div>
      </div>
    );
  }

  if (!hasModeratorAccess) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <div className="text-center">
          <div className="mb-4 text-4xl">🚫</div>
          <h1 className="mb-2 text-2xl font-bold text-gray-900">
            Access Denied
          </h1>
          <p className="text-gray-600">
            You don't have permission to access the moderator dashboard.
          </p>
        </div>
      </div>
    );
  }

  return <>{children}</>;
}
