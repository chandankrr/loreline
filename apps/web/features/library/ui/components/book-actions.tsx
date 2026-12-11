import { useState } from "react";

import { FolderIcon, PencilIcon, Trash2Icon } from "lucide-react";

import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@loreline/ui/components/dropdown-menu";
import { toast } from "@loreline/ui/components/toast";

import { useConfirm } from "@/hooks/use-confirm";

import { type TListBooksResponse, useDeleteBook } from "../../api";
import { MoveBookDialog } from "./move-book-dailog";
import { UpdateBookDialog } from "./update-book-dialog";

type BookActionsProps = {
  book: TListBooksResponse["data"][number];
  children: React.ReactElement;
};

export const BookActions = ({ book, children }: BookActionsProps) => {
  const [openUpdate, setOpenUpdate] = useState(false);
  const [openMove, setOpenMove] = useState(false);

  const [DeleteBookDialog, confirmDelete] = useConfirm(
    "Delete book?",
    `This permanently removes “${book.title}”, its PDF, generated images, highlights, notes, and search index.`,
    "destructive",
  );

  const { mutate, isPending } = useDeleteBook();

  async function handleDelete() {
    const ok = await confirmDelete();

    if (!ok) return;

    mutate(
      { bookId: book.id },
      {
        onSuccess: () => {
          toast.add({
            title: "Book deleted successfully",
            type: "success",
          });
        },
      },
    );
  }

  return (
    <>
      <UpdateBookDialog
        initialValues={book}
        open={openUpdate}
        onOpenChange={setOpenUpdate}
      />
      <MoveBookDialog
        bookTitle={book.title}
        bookId={book.id}
        folderId={book.folderId}
        open={openMove}
        onOpenChange={setOpenMove}
      />
      <DeleteBookDialog />

      <DropdownMenu>
        <DropdownMenuTrigger render={children} />
        <DropdownMenuContent align="end" className="w-36">
          <DropdownMenuItem onClick={() => setOpenUpdate(true)}>
            <PencilIcon />
            Update details
          </DropdownMenuItem>
          <DropdownMenuItem onClick={() => setOpenMove(true)}>
            <FolderIcon />
            Move to…
          </DropdownMenuItem>
          <DropdownMenuItem
            variant="destructive"
            disabled={isPending}
            onClick={handleDelete}
          >
            <Trash2Icon />
            Delete
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
    </>
  );
};
