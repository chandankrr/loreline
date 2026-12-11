import { FolderPlusIcon, PlusIcon } from "lucide-react";

import { Button } from "@loreline/ui/components/button";

import { CreateBookDialog } from "./create-book-dialog";
import { CreateFolderDialog } from "./create-folder-dialog";

type LibraryActionsProps = {
  folderOpen: boolean;
  onFolderOpenChange: (open: boolean) => void;
  bookOpen: boolean;
  onBookOpenChange: (open: boolean) => void;
};

export const LibraryActions = ({
  folderOpen,
  onFolderOpenChange,
  bookOpen,
  onBookOpenChange,
}: LibraryActionsProps) => {
  return (
    <>
      <CreateFolderDialog open={folderOpen} onOpenChange={onFolderOpenChange} />
      <CreateBookDialog open={bookOpen} onOpenChange={onBookOpenChange} />
      <div className="flex flex-col justify-between gap-7 sm:flex-row sm:items-end">
        <div>
          <p className="font-semibold text-brand-ink text-sm">
            Your reading room
          </p>
          <h1 className="mt-3 font-semibold text-5xl tracking-[-0.047em]">
            Library
          </h1>
          <p className="mt-3 text-muted-foreground">
            A shelf for books you want to understand, not merely finish.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Button
            size="lg"
            variant="outline"
            className="h-10"
            onClick={() => onFolderOpenChange(true)}
          >
            <FolderPlusIcon />
            New stack
          </Button>
          <Button
            size="lg"
            className="h-10"
            onClick={() => onBookOpenChange(true)}
          >
            <PlusIcon />
            Add a book
          </Button>
        </div>
      </div>
    </>
  );
};
