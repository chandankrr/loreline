import { FileTextIcon, PlusIcon } from "lucide-react";

import { Button } from "@loreline/ui/components/button";

import { InfiniteScroll } from "@/components/infinite-scroll";

import type { TListBooksResponse } from "../../api";
import { useLibraryFilters } from "../../hooks/use-library-filters";
import { BookCard } from "./book-card";

type BookGridProps = {
  books: TListBooksResponse["data"];
  isLoading: boolean;
  isError: boolean;
  isRetrying: boolean;
  onRetry: () => void;
  hasNextPage: boolean;
  fetchNextPage: () => void;
  isFetchingNextPage: boolean;
  onBookOpenChange: (open: boolean) => void;
  folderCount: number;
};

export const BookGrid = ({
  books,
  isLoading,
  isError,
  isRetrying,
  onRetry,
  hasNextPage,
  fetchNextPage,
  isFetchingNextPage,
  onBookOpenChange,
  folderCount,
}: BookGridProps) => {
  const [filters] = useLibraryFilters();

  if (isLoading) {
    return <BookGridSkeleton />;
  }

  if (isError) {
    return (
      <div className="my-12 rounded-2xl border bg-card p-8">
        <p className="font-medium">Your library could not be loaded.</p>
        <p className="mt-1 text-muted-foreground text-sm">
          Loreline couldn’t load your library. Please try again.
        </p>
        <Button
          className="mt-4"
          variant="outline"
          disabled={isRetrying}
          onClick={onRetry}
        >
          Try again
        </Button>
      </div>
    );
  }

  if (books.length === 0 && folderCount === 0) {
    return (
      <div className="my-12 flex min-h-96 flex-col items-center justify-center rounded-[2.5rem] bg-card text-center">
        <span className="grid size-14 place-items-center rounded-full bg-control">
          <FileTextIcon className="size-6 text-brand-ink" />
        </span>
        <h2 className="mt-5 font-semibold text-3xl tracking-[-0.04em]">
          {filters.search
            ? "Nothing on this shelf"
            : "Your first book belongs here"}
        </h2>
        <p className="mt-2 max-w-sm text-muted-foreground text-sm leading-relaxed">
          {filters.search
            ? "Try a different title or author."
            : "Upload a PDF and Loreline will prepare a private, conversational reading space."}
        </p>
        {!filters.search && (
          <Button className="mt-6" onClick={() => onBookOpenChange(true)}>
            <PlusIcon />
            Add your first book
          </Button>
        )}
      </div>
    );
  }

  return (
    <>
      <div className="grid grid-cols-2 gap-x-5 gap-y-10 py-10 sm:grid-cols-3 lg:grid-cols-5 xl:grid-cols-6">
        {books.map((book, index) => (
          <BookCard key={book.id} book={book} index={index} />
        ))}
      </div>
      <InfiniteScroll
        isLoading={isLoading}
        hasNextPage={hasNextPage}
        isFetchingNextPage={isFetchingNextPage}
        fetchNextPage={fetchNextPage}
      />
    </>
  );
};

const BookGridSkeleton = () => {
  return (
    <div className="grid grid-cols-2 gap-5 py-10 sm:grid-cols-3 lg:grid-cols-5 xl:grid-cols-6">
      {Array.from({ length: 6 }).map((_, index) => (
        <div
          // biome-ignore lint/suspicious/noArrayIndexKey: static-length skeleton
          key={index}
          className="aspect-[3/4.15] animate-pulse rounded-xl bg-muted"
        />
      ))}
    </div>
  );
};
