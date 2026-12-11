import { useEffect } from "react";

import { LoaderCircle } from "lucide-react";

import { Button } from "@loreline/ui/components/button";

import { useIntersectionObserver } from "@/hooks/use-intersection-observer";

type InfiniteScrollProps = {
  isManual?: boolean;
  isLoading: boolean;
  hasNextPage: boolean;
  isFetchingNextPage: boolean;
  fetchNextPage: () => void;
};

export const InfiniteScroll = ({
  isManual = false,
  isLoading,
  hasNextPage,
  isFetchingNextPage,
  fetchNextPage,
}: InfiniteScrollProps) => {
  const { targetRef, isIntersecting } = useIntersectionObserver({
    threshold: 0.5,
    rootMargin: "100px",
  });

  useEffect(() => {
    if (isIntersecting && hasNextPage && !isFetchingNextPage && !isManual) {
      fetchNextPage();
    }
  }, [
    isIntersecting,
    hasNextPage,
    isFetchingNextPage,
    fetchNextPage,
    isManual,
  ]);

  if (isLoading) return null;

  return (
    <div className="flex justify-center">
      <div ref={targetRef} className="h-6 w-full" />
      {hasNextPage && (
        <Button
          variant="outline"
          disabled={!hasNextPage || isFetchingNextPage}
          onClick={() => fetchNextPage()}
        >
          {isFetchingNextPage && <LoaderCircle className="animate-spin" />} Load
          more
        </Button>
      )}
    </div>
  );
};
