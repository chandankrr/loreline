"use client";

import { useEffect } from "react";

import { Button } from "@loreline/ui/components/button";
import { toast } from "@loreline/ui/components/toast";

export default function LibraryError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    toast.add({
      title: error.message || "Something went wrong",
      type: "error",
    });
  }, [error]);

  return (
    <main className="grid min-h-[70vh] place-items-center p-6 text-center">
      <div className="max-w-md">
        <p className="font-semibold text-brand-ink text-sm">A brief pause</p>
        <h1 className="mt-3 font-semibold text-4xl tracking-[-0.04em]">
          That page didn&apos;t come together.
        </h1>
        <p className="mt-3 text-muted-foreground text-sm leading-relaxed">
          Nothing was lost. Try the action again.
        </p>
        <Button className="mt-6" onClick={reset}>
          Try again
        </Button>
      </div>
    </main>
  );
}
