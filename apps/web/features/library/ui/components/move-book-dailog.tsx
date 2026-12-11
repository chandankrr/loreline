import { useState } from "react";

import { LoaderCircleIcon } from "lucide-react";

import { Button } from "@loreline/ui/components/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@loreline/ui/components/dialog";
import { toast } from "@loreline/ui/components/toast";

import { useMoveBook } from "../../api";
import { FolderDestinationPicker } from "./folder-destination-picker";

type MoveBookDialogProps = {
  bookTitle: string;
  bookId: string;
  folderId: string | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
};

export const MoveBookDialog = ({
  bookTitle,
  bookId,
  folderId,
  open,
  onOpenChange,
}: MoveBookDialogProps) => {
  const [destination, setDestination] = useState<string | null>(folderId);
  const { mutate, isPending } = useMoveBook();

  function handleOpenChange(open: boolean) {
    if (open) setDestination(folderId);
    onOpenChange(open);
  }

  function handleMove() {
    mutate(
      {
        bookId,
        body: {
          folderId: destination,
        },
      },
      {
        onSuccess: () => {
          toast.add({ title: "Book moved successfully", type: "success" });
          onOpenChange(false);
        },
      },
    );
  }

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Move book</DialogTitle>
          <DialogDescription>
            Choose where to keep “{bookTitle}”.
          </DialogDescription>
        </DialogHeader>
        <FolderDestinationPicker
          folderId={folderId as string}
          value={destination}
          onChange={setDestination}
        />
        <DialogFooter>
          <Button
            type="button"
            variant="ghost"
            onClick={() => onOpenChange(false)}
          >
            Cancel
          </Button>
          <Button
            type="button"
            disabled={isPending || destination === folderId}
            onClick={handleMove}
          >
            {isPending && <LoaderCircleIcon className="animate-spin" />}
            Move book
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};
