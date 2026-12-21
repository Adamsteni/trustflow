"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { LoaderCircle } from "lucide-react";
import { useAuth } from "@/lib/auth";
import { TrustFlowMark } from "@/components/brand/TrustFlowMark";

export function AuthGuard({ children }: { children: React.ReactNode }) {
  const { isSignedIn } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (!isSignedIn) {
      router.replace("/sign-in");
    }
  }, [isSignedIn, router]);

  if (!isSignedIn) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center gap-4 bg-background px-6 text-center">
        <TrustFlowMark className="h-12 w-12" />
        <div className="flex items-center gap-2 text-sm text-muted-foreground">
          <LoaderCircle size={16} className="animate-spin text-accent" />
          Redirecting to sign in...
        </div>
      </div>
    );
  }

  return <>{children}</>;
}
