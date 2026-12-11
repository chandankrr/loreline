import dynamic from "next/dynamic";

import { BookOpenIcon } from "lucide-react";

import { Progress } from "@loreline/ui/components/progress";
import { cn } from "@loreline/ui/lib/utils";

import type { TListBooksResponse } from "../../api";

const BookThumbnail = dynamic(
  () => import("./book-thumbnail").then((mod) => mod.BookThumbnail),
  { ssr: false },
);

type BookCoverProps = {
  book: TListBooksResponse["data"][number];
  index: number;
};

export const BookCover = ({ book, index }: BookCoverProps) => {
  const tones = ["bg-coral-soft", "bg-sage-soft", "bg-sky-soft", "bg-accent"];

  return (
    <div
      className={cn(
        "relative aspect-[3/4.15] overflow-hidden rounded-2xl border shadow-soft transition-transform duration-300 group-hover:-translate-y-1",
        tones[index % tones.length],
      )}
    >
      {book.status === "ready" ? (
        <BookThumbnail bookId={book.id} title={book.title} />
      ) : (
        <div className="flex h-full flex-col justify-between p-5">
          <span className="font-mono text-[0.58rem] text-foreground/55 uppercase tracking-[0.18em]">
            Preparing PDF
          </span>
          <p className="text-balance font-semibold text-2xl leading-[1.05] tracking-[-0.04em]">
            {book.title}
          </p>
          <BookOpenIcon className="size-4 text-foreground/55" />
        </div>
      )}

      {book.status === "ready" && book.progress > 0 && (
        <Progress
          value={book.progress * 100}
          aria-label={`Reading progress for ${book.title}`}
          className={cn(
            "pointer-events-none absolute inset-x-0 bottom-0 gap-0",
            "**:data-[slot=progress-track]:rounded-none **:data-[slot=progress-track]:bg-transparent",
            "**:data-[slot=progress-indicator]:bg-red-600",
          )}
        />
      )}

      <div className="pointer-events-none absolute inset-0 rounded-[inherit] ring-1 ring-foreground/8 ring-inset" />
      <div className="pointer-events-none absolute inset-y-0 left-2 w-px bg-foreground/10" />
    </div>
  );
};
