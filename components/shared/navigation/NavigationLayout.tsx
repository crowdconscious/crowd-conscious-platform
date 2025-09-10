'use client'

import { MobileNav } from "@/components/shared/navigation/MobileNav";
import { MobileHeader } from "@/components/shared/navigation/MobileHeader";
import { useUserType } from "@/hooks/useUserType";

interface NavigationLayoutProps {
  children: React.ReactNode;
}

export function NavigationLayout({ children }: NavigationLayoutProps) {
  const userType = useUserType();

  return (
    <>
      <MobileNav userType={userType} />
      <MobileHeader />
      <div className="pb-16 md:pb-0">
        {children}
      </div>
    </>
  );
}
