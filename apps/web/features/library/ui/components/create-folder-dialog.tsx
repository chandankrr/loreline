import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@loreline/ui/components/dialog";

import { FolderForm } from "./folder-form";

type CreateFolderDialogProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
};

export const CreateFolderDialog = ({
  open,
  onOpenChange,
}: CreateFolderDialogProps) => {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="rounded-3xl p-6 sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Create a stack</DialogTitle>
          <DialogDescription>
            Keep related books together. Stacks can contain other stacks.
          </DialogDescription>
        </DialogHeader>
        <FolderForm
          onSuccess={() => onOpenChange(false)}
          onCancel={() => onOpenChange(false)}
        />
      </DialogContent>
    </Dialog>
  );
};
