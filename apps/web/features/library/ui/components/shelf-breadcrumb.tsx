import { ChevronRightIcon } from "lucide-react";

import type { TGetFolderBreadcrumbResponse } from "../../api";
import { DropTarget } from "./drop-target";

type ShelfBreadcrumbProps = {
  hasFolder: boolean;
  folders: TGetFolderBreadcrumbResponse["breadcrumb"];
  isLoading: boolean;
  isError: boolean;
  onSelectFolder: (id: string) => void;
  onReturnToShelf: () => void;
};

export const ShelfBreadcrumb = ({
  hasFolder,
  folders,
  isLoading,
  isError,
  onSelectFolder,
  onReturnToShelf,
}: ShelfBreadcrumbProps) => {
  return (
    <div className="mt-4 flex min-h-8 items-center gap-1 text-muted-foreground text-sm">
      <DropTarget
        id="shelf-target"
        data={{ type: "shelf-target", id: "shelf" }}
        className="rounded-md"
      >
        <button
          type="button"
          className="px-1 font-medium text-foreground hover:text-brand-ink"
          onClick={onReturnToShelf}
        >
          Shelf
        </button>
      </DropTarget>

      {hasFolder && isLoading ? (
        <span className="ml-2 h-4 w-24 animate-pulse rounded bg-muted" />
      ) : hasFolder && isError ? (
        <span className="ml-2">Stack path unavailable.</span>
      ) : (
        folders.map((folder, index) => (
          <span key={folder.id} className="flex min-w-0 items-center gap-1">
            <ChevronRightIcon className="size-3.5 shrink-0" />
            {index === folders.length - 1 ? (
              <span className="truncate font-medium text-foreground">
                {folder.name}
              </span>
            ) : (
              <button
                type="button"
                className="truncate hover:text-foreground"
                onClick={() => onSelectFolder(folder.id)}
              >
                {folder.name}
              </button>
            )}
          </span>
        ))
      )}
    </div>
  );
};
