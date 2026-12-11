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

import { useMoveFolder } from "../../api";
import { FolderDestinationPicker } from "./folder-destination-picker";

type MoveStackDialogProps = {
  stackName: string;
  folderId: string;
  parentId: string | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
};

export const MoveStackDialog = ({
  stackName,
  folderId,
  parentId,
  open,
  onOpenChange,
}: MoveStackDialogProps) => {
  const [destination, setDestination] = useState<string | null>(parentId);
  const { mutate, isPending } = useMoveFolder();

  function handleOpenChange(open: boolean) {
    if (open) setDestination(parentId);
    onOpenChange(open);
  }

  function handleMove() {
    mutate(
      {
        folderId,
        body: {
          parentId: destination,
        },
      },
      {
        onSuccess: () => {
          toast.add({ title: "Stack moved successfully", type: "success" });
          onOpenChange(false);
        },
      },
    );
  }

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogContent className="rounded-3xl p-6 sm:max-w-md">
        <DialogHeader>
          <DialogTitle> Move stack</DialogTitle>
          <DialogDescription>
            Choose where to place “{stackName}”.
          </DialogDescription>
        </DialogHeader>
        <FolderDestinationPicker
          folderId={folderId}
          currentParentId={parentId}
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
            disabled={isPending || destination === parentId}
            onClick={handleMove}
          >
            {isPending && <LoaderCircleIcon className="animate-spin" />}
            Move stack
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};
