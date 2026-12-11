import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@loreline/ui/components/dialog";

import { CreateBookForm } from "./create-book-form";

type CreateBookDialogProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
};

export const CreateBookDialog = ({
  open,
  onOpenChange,
}: CreateBookDialogProps) => {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="rounded-3xl p-6 sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>Bring in a book</DialogTitle>
          <DialogDescription>
            Upload directly to private storage. Loreline reads every page, then
            builds the semantic index used for grounded voice answers.
          </DialogDescription>
        </DialogHeader>
        <CreateBookForm
          onSuccess={() => onOpenChange(false)}
          onCancel={() => onOpenChange(false)}
        />
      </DialogContent>
    </Dialog>
  );
};
