import {
  CheckIcon,
  CircleAlertIcon,
  LoaderCircleIcon,
  SparklesIcon,
} from "lucide-react";

import { Progress } from "@loreline/ui/components/progress";

import type { TListBooksResponse } from "../../api";
import { indexingPercent } from "../../lib/utils";

type IndexingStateProps = {
  book: TListBooksResponse["data"][number];
};

export const IndexingState = ({ book }: IndexingStateProps) => {
  const percent = indexingPercent(book);

  if (book.status !== "ready") {
    return (
      <div className="mt-3 rounded-xl border bg-card px-3 py-2.5">
        <div className="flex items-center gap-2 font-medium text-xs">
          {book.status === "processing" ? (
            <LoaderCircleIcon className="size-3.5 animate-spin text-brand-ink" />
          ) : (
            <CircleAlertIcon className="size-3.5 text-destructive" />
          )}
          {book.status === "processing"
            ? "PDF preparation paused"
            : "PDF needs attention"}
        </div>
        <p className="mt-1 text-[0.7rem] text-muted-foreground leading-relaxed">
          {book.errorMessage ??
            "Resume from the private upload already in storage."}
        </p>
      </div>
    );
  }

  if (book.indexingStatus === "ready") {
    return (
      <div className="mt-3 flex items-center gap-1.5 font-medium text-brand-ink text-xs">
        <span className="grid size-5 place-items-center rounded-full bg-brand-soft">
          <CheckIcon className="size-3" />
        </span>
        Embeddings indexed
      </div>
    );
  }

  if (book.indexingStatus === "failed") {
    return (
      <div className="mt-3 rounded-xl border border-destructive/20 bg-destructive/5 px-3 py-2.5">
        <div className="flex items-center gap-2 font-medium text-destructive text-xs">
          <CircleAlertIcon className="size-3.5" />
          {book.totalChunks === 0
            ? "No searchable text found"
            : "Grounded search paused"}
        </div>
        <p className="mt-1 text-[0.7rem] text-muted-foreground leading-relaxed">
          {book.indexingError ?? "The semantic index needs another try."}
        </p>
      </div>
    );
  }

  return (
    <div className="mt-3 rounded-xl border bg-card px-3 py-2.5">
      <div className="flex items-center justify-between gap-3 font-medium text-xs">
        <span className="flex items-center gap-2">
          <SparklesIcon className="size-3.5 text-brand-ink" />
          Building grounded search
        </span>
        <span className="text-muted-foreground tabular-nums">{percent}%</span>
      </div>
      <Progress
        value={percent}
        aria-label={`Semantic indexing ${percent}% complete`}
        className="mt-2 h-1"
      />
      <p className="mt-1.5 text-[0.68rem] text-muted-foreground">
        {book.indexedChunks.toLocaleString()} of{" "}
        {book.totalChunks.toLocaleString()} passages indexed
      </p>
    </div>
  );
};
