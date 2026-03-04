"use client";

import { AppProgressProvider as ProgressProvider } from "@bprogress/next";

export function ProgressProviderWrapper({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <ProgressProvider
      height="4px"
      color="#9bbc99"
      options={{ showSpinner: false }}
      shallowRouting
    >
      {children}
    </ProgressProvider>
  );
}
