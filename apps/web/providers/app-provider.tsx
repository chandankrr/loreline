import type { PropsWithChildren } from "react";

import { NuqsAdapter } from "nuqs/adapters/next/app";

import { Toaster } from "@loreline/ui/components/toast";
import { TooltipProvider } from "@loreline/ui/components/tooltip";

import { AuthProvider } from "@/features/auth/providers/auth-provider";

import { QueryProvider } from "./query-provider";

export const AppProvider = ({ children }: PropsWithChildren) => {
  return (
    <QueryProvider>
      <NuqsAdapter>
        <AuthProvider>
          <TooltipProvider>{children}</TooltipProvider>
        </AuthProvider>
        <Toaster />
      </NuqsAdapter>
    </QueryProvider>
  );
};
