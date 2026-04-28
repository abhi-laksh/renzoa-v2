"use client";

import { GoogleOAuthProvider } from "@react-oauth/google";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { useState, type ReactNode } from "react";
import { trpc } from "./client";
import { createLinks } from "./links";

interface ProvidersProps {
  children: ReactNode;
  googleClientId: string;
}

export function Providers({ children, googleClientId }: ProvidersProps) {
  const [queryClient] = useState(() => new QueryClient());
  const [trpcClient] = useState(() => trpc.createClient({ links: createLinks() }));

  return (
    <GoogleOAuthProvider clientId={googleClientId}>
      <trpc.Provider client={trpcClient} queryClient={queryClient}>
        <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>
      </trpc.Provider>
    </GoogleOAuthProvider>
  );
}
