"use client"

import { MobileNav } from "@/components/shared/navigation/MobileNav";
import { MobileHeader } from "@/components/shared/navigation/MobileHeader";
import { useUserType } from "@/hooks/useUserType";

interface ClientProvidersProps {
  children: React.ReactNode;
}

export function ClientProviders({ children }: ClientProvidersProps) {
  const { userType, loading } = useUserType();
  
  if (loading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-primary mx-auto mb-4"></div>
          <p className="text-muted-foreground">Loading...</p>
        </div>
      </div>
    );
  }
  
  return (
    <>
      <MobileHeader />
      <div className="pb-16 md:pb-0">
        {children}
      </div>
      <MobileNav userType={userType} />
    </>
  );
}
