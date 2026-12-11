import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@loreline/ui/components/dialog";

import type { TListFoldersResponse } from "../../api";
import { FolderForm } from "./folder-form";

type RenameStackDialogProps = {
  initialValues: TListFoldersResponse["folders"][number];
  open: boolean;
  onOpenChange: (open: boolean) => void;
};

export const RenameStackDialog = ({
  initialValues,
  open,
  onOpenChange,
}: RenameStackDialogProps) => {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="rounded-3xl p-6 sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Rename stack</DialogTitle>
          <DialogDescription>
            Choose a clear name for this collection.
          </DialogDescription>
        </DialogHeader>
        <FolderForm
          initialValues={initialValues}
          onSuccess={() => onOpenChange(false)}
          onCancel={() => onOpenChange(false)}
        />
      </DialogContent>
    </Dialog>
  );
};
