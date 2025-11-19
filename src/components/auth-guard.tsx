"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";

import { useUser } from "@clerk/nextjs";

interface AuthGuardProps {
  children: React.ReactNode;
  redirectTo?: string;
  loadingComponent?: React.ReactNode;
}

export function AuthGuard({
  children,
  redirectTo = "/sign-in",
  loadingComponent,
}: AuthGuardProps) {
  const { isLoaded, isSignedIn, user } = useUser();
  const router = useRouter();
  const [isAuthenticated, setIsAuthenticated] = useState<boolean | null>(null);
  const [timeoutReached, setTimeoutReached] = useState(false);

  useEffect(() => {
    // Set a timeout to prevent infinite loading
    const timeout = setTimeout(() => {
      setTimeoutReached(true);
      if (!isLoaded) {
        console.warn("Auth loading timeout reached, redirecting to sign-in");
        window.location.href = redirectTo;
      }
    }, 10000); // 10 second timeout

    if (isLoaded) {
      clearTimeout(timeout);
      const authenticated = isSignedIn && !!user;
      setIsAuthenticated(authenticated);

      if (!authenticated) {
        // Redirect to sign-in page if not authenticated
        router.push(redirectTo);
      }
    }

    return () => clearTimeout(timeout);
  }, [isLoaded, isSignedIn, user, router, redirectTo]);

  // Show loading while checking authentication
  if ((!isLoaded || isAuthenticated === null) && !timeoutReached) {
    return (
      loadingComponent || (
        <div className="flex min-h-screen items-center justify-center">
          <div className="text-center">
            <div className="h-8 w-8 animate-spin rounded-full border-b-2 border-emerald-600 mx-auto mb-2"></div>
            <p className="text-muted-foreground text-sm">Loading authentication...</p>
          </div>
        </div>
      )
    );
  }

  // If timeout reached and still not loaded, show error
  if (timeoutReached && !isLoaded) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <div className="text-center">
          <div className="mb-4 text-4xl">⚠️</div>
          <h1 className="mb-2 text-2xl font-bold text-gray-900 dark:text-white">
            Authentication Timeout
          </h1>
          <p className="text-gray-600 dark:text-gray-400 mb-4">
            Taking too long to load. Please try refreshing the page.
          </p>
          <button 
            onClick={() => window.location.reload()}
            className="px-4 py-2 bg-emerald-600 text-white rounded-md hover:bg-emerald-700"
          >
            Refresh Page
          </button>
        </div>
      </div>
    );
  }

  // Don't render children if not authenticated (will redirect)
  if (!isAuthenticated) {
    return null;
  }

  // Render children if authenticated
  return <>{children}</>;
}

// Hook to get authentication status
export function useAuthGuard() {
  const { isLoaded, isSignedIn, user } = useUser();
  const [timeoutReached, setTimeoutReached] = useState(false);

  useEffect(() => {
    const timeout = setTimeout(() => {
      if (!isLoaded) {
        setTimeoutReached(true);
      }
    }, 10000);

    if (isLoaded) {
      clearTimeout(timeout);
    }

    return () => clearTimeout(timeout);
  }, [isLoaded]);

  const isAuthenticated = isLoaded && isSignedIn && !!user;
  const isLoading = !isLoaded && !timeoutReached;

  return {
    isAuthenticated,
    isLoading,
    user,
    timeoutReached,
  };
}
