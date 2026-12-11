import { Button } from "@loreline/ui/components/button";

import type { TListFoldersResponse } from "../../api";
import { StackCard } from "./stack-card";

type StackGridProps = {
  stacks: TListFoldersResponse["folders"];
  isLoading: boolean;
  isError: boolean;
  isRetrying: boolean;
  onRetry: () => void;
  getStackHref: (id: string) => string;
};

export const StackGrid = ({
  stacks,
  isLoading,
  isError,
  isRetrying,
  onRetry,
  getStackHref,
}: StackGridProps) => {
  if (isLoading) {
    return <StackGridSkeleton />;
  }

  if (isError) {
    return (
      <div className="flex items-center justify-between gap-3 py-4 text-muted-foreground text-sm">
        <span className="truncate">
          Loreline couldn’t load your stacks. Please try again.
        </span>
        <Button
          size="sm"
          variant="ghost"
          disabled={isRetrying}
          onClick={onRetry}
        >
          Retry
        </Button>
      </div>
    );
  }

  if (stacks.length === 0) return null;

  return (
    <div className="grid grid-cols-2 gap-3 py-6 sm:grid-cols-3 lg:grid-cols-5 xl:grid-cols-6">
      {stacks.map((stack) => (
        <StackCard key={stack.id} stack={stack} href={getStackHref(stack.id)} />
      ))}
    </div>
  );
};

const StackGridSkeleton = () => {
  return (
    <div className="grid grid-cols-2 gap-3 py-6 sm:grid-cols-3 lg:grid-cols-5 xl:grid-cols-6">
      {Array.from({ length: 3 }).map((_, index) => (
        <div
          // biome-ignore lint/suspicious/noArrayIndexKey: static-length skeleton
          key={index}
          className="h-14.5 animate-pulse rounded-xl bg-muted"
        />
      ))}
    </div>
  );
};
