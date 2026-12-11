import Link from "next/link";

import { formatDistanceToNow } from "date-fns";
import {
  ArrowRightIcon,
  EllipsisIcon,
  GripVerticalIcon,
  LoaderCircleIcon,
  RefreshCwIcon,
} from "lucide-react";

import { Button } from "@loreline/ui/components/button";

import type { TListBooksResponse } from "../../api";
import { formatFileSize } from "../../lib/utils";
import { BookActions } from "./book-actions";
import { BookCover } from "./book-cover";
import { DraggableItem } from "./draggable-item";
import { IndexingState } from "./indexing-state";

type BookCardProps = {
  book: TListBooksResponse["data"][number];
  index: number;
};

export const BookCard = ({ book, index }: BookCardProps) => {
  const canRead = book.status === "ready";
  const canRetryIndex =
    canRead && book.indexingStatus === "failed" && book.totalChunks > 0;
  const retrying = true;

  return (
    <DraggableItem
      key={book.id}
      id={`book:${book.id}`}
      data={{ type: "book", id: book.id }}
      className="group relative min-w-0"
    >
      {(handleRef) => (
        <>
          <button
            ref={handleRef}
            type="button"
            data-drag-handle
            aria-label={`Drag ${book.title}`}
            className="absolute top-2 left-2 z-10 grid size-8 cursor-grab place-items-center rounded-lg bg-card/85 text-muted-foreground opacity-0 shadow-sm backdrop-blur-sm transition-opacity hover:text-foreground focus-visible:opacity-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring active:cursor-grabbing group-hover:opacity-100"
          >
            <GripVerticalIcon className="size-4" />
          </button>
          {canRead ? (
            <Link
              href={`/library/${book.id}`}
              aria-label={`Read ${book.title}`}
            >
              <BookCover book={book} index={index} />
            </Link>
          ) : (
            <BookCover book={book} index={index} />
          )}
          <div className="mt-4">
            {canRead ? (
              <Link
                href={`/library/${book.id}`}
                className="flex items-start justify-between gap-2"
              >
                <h2 title={book.title} className="truncate font-semibold">
                  {book.title}
                </h2>
                <ArrowRightIcon className="mt-0.5 size-4 shrink-0 -translate-x-1 opacity-0 transition-all group-hover:translate-x-0 group-hover:opacity-100" />
              </Link>
            ) : (
              <h2 title={book.title} className="truncate font-semibold">
                {book.title}
              </h2>
            )}
            <p className="mt-1 truncate text-muted-foreground text-xs">
              {book.author ||
                (canRead
                  ? `${book.pageCount} pages`
                  : formatFileSize(book.fileSize))}{" "}
              ·{" "}
              {formatDistanceToNow(new Date(book.lastOpenedAt), {
                addSuffix: true,
              })}
            </p>
            <IndexingState book={book} />
            {(!canRead || canRetryIndex) && (
              <Button
                type="button"
                size="sm"
                variant="outline"
                className="mt-3 w-full"
                disabled={retrying}
                onClick={() => true}
              >
                {retrying ? (
                  <LoaderCircleIcon className="animate-spin" />
                ) : (
                  <RefreshCwIcon />
                )}
                {canRead ? "Retry search index" : "Resume preparation"}
              </Button>
            )}
          </div>
          <BookActions book={book}>
            <Button
              size="icon-sm"
              variant="ghost"
              aria-label={`Actions for ${book.title}`}
              className="absolute top-2 right-2 bg-card/85 opacity-0 backdrop-blur-sm focus-visible:opacity-100 group-hover:opacity-100"
            >
              <EllipsisIcon />
            </Button>
          </BookActions>
        </>
      )}
    </DraggableItem>
  );
};
