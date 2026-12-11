import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@loreline/ui/components/dialog";

import type { TListBooksResponse } from "../../api";
import { UpdateBookForm } from "./update-book-form";

type UpdateBookDialogProps = {
  initialValues: TListBooksResponse["data"][number];
  open: boolean;
  onOpenChange: (open: boolean) => void;
};

export const UpdateBookDialog = ({
  initialValues,
  open,
  onOpenChange,
}: UpdateBookDialogProps) => {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Update details</DialogTitle>
          <DialogDescription>
            Edit the title and author of your book.
          </DialogDescription>
        </DialogHeader>
        <UpdateBookForm
          initialValues={initialValues}
          onSuccess={() => onOpenChange(false)}
          onCancel={() => onOpenChange(false)}
        />
      </DialogContent>
    </Dialog>
  );
};
