"use client";

import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { useState } from "react";
import { Toaster } from "sonner";

export default function Providers({ children }) {
  const [client] = useState(
    () =>
      new QueryClient({
        defaultOptions: {
          queries: {
            staleTime: 15_000,
            // Only network failures and 5xx are worth another try
            retry: (count, error) => count < 1 && (error.status === 0 || error.status >= 500),
          },
        },
      })
  );
  return (
    <QueryClientProvider client={client}>
      {children}
      <Toaster position="bottom-left" dir="rtl" richColors toastOptions={{ style: { fontFamily: "inherit" } }} />
    </QueryClientProvider>
  );
}
