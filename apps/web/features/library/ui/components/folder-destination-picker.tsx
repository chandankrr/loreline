import { FolderIcon } from "lucide-react";

import { Button } from "@loreline/ui/components/button";

import { useFolderTree } from "../../api";
import { flattenFolderTree, getExcludedFolderIds } from "../../lib/utils";

type FolderDestinationPickerProps = {
  folderId: string;
  currentParentId?: string | null;
  value: string | null;
  onChange: (id: string | null) => void;
};

export const FolderDestinationPicker = ({
  folderId,
  currentParentId,
  value,
  onChange,
}: FolderDestinationPickerProps) => {
  const { data, isLoading, isError, refetch } = useFolderTree();

  const folderTree = data?.tree ?? [];
  const folderOptions = flattenFolderTree(folderTree);
  const excludedFolderIds = getExcludedFolderIds(folderTree, folderId);
  const moveStackOptions = folderOptions.filter(
    ({ folder }) => !excludedFolderIds.has(folder.id),
  );

  if (isLoading) {
    return <div className="h-10 animate-pulse rounded-lg bg-muted" />;
  }

  if (isError) {
    return (
      <div className="flex items-center justify-between gap-3 py-3 text-muted-foreground text-sm">
        <span>Stacks could not be loaded.</span>
        <Button size="sm" variant="ghost" onClick={() => refetch}>
          Retry
        </Button>
      </div>
    );
  }

  return (
    <div className="max-h-72 space-y-1 overflow-y-auto">
      <button
        type="button"
        aria-pressed={value === null}
        onClick={() => onChange(null)}
        className="flex w-full items-center gap-3 rounded-lg p-2 text-left text-sm hover:bg-control aria-pressed:bg-control"
      >
        <FolderIcon className="size-4 text-brand-ink" />
        <span>Shelf</span>
        {currentParentId === null && (
          <span className="ml-auto text-muted-foreground text-xs">Current</span>
        )}
      </button>
      {moveStackOptions.map(({ folder, depth }) => (
        <button
          key={folder.id}
          type="button"
          aria-pressed={value === folder.id}
          onClick={() => onChange(folder.id)}
          style={{ paddingLeft: `${0.5 + depth * 1.25}rem` }}
          className="flex w-full items-center gap-3 rounded-lg p-2 pr-2 text-left text-sm hover:bg-control aria-pressed:bg-control"
        >
          <FolderIcon className="size-4 shrink-0 text-brand-ink" />
          <span className="truncate">{folder.name}</span>
          {folder.id === currentParentId && (
            <span className="ml-auto text-muted-foreground text-xs">
              Current
            </span>
          )}
        </button>
      ))}
    </div>
  );
};
