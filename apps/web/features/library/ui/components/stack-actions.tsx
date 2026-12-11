import { useState } from "react";

import { ArrowRightLeft, PencilIcon, Trash2Icon } from "lucide-react";

import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@loreline/ui/components/dropdown-menu";
import { toast } from "@loreline/ui/components/toast";

import { useConfirm } from "@/hooks/use-confirm";

import { type TListFoldersResponse, useDeleteFolder } from "../../api";
import { MoveStackDialog } from "./move-stack-dialog";
import { RenameStackDialog } from "./rename-stack-dialog";

type StackActionsProps = {
  stack: TListFoldersResponse["folders"][number];
  children: React.ReactElement;
};

export const StackActions = ({ stack, children }: StackActionsProps) => {
  const [openRename, setOpenRename] = useState(false);
  const [openMove, setOpenMove] = useState(false);

  const [DeleteStackDialog, confirmDelete] = useConfirm(
    "Delete stack?",
    `This permanently deletes “${stack.name}” and everything nested inside it.`,
    "destructive",
  );

  const { mutate, isPending } = useDeleteFolder();

  async function handleDelete() {
    const ok = await confirmDelete({ resourceName: stack.name });

    if (!ok) return;

    mutate(
      { folderId: stack.id },
      {
        onSuccess: () => {
          toast.add({
            title: "Stack deleted successfully",
            type: "success",
          });
        },
      },
    );
  }

  return (
    <>
      <RenameStackDialog
        initialValues={stack}
        open={openRename}
        onOpenChange={setOpenRename}
      />
      <MoveStackDialog
        stackName={stack.name}
        folderId={stack.id}
        parentId={stack.parentId ?? null}
        open={openMove}
        onOpenChange={setOpenMove}
      />
      <DeleteStackDialog>
        <div className="rounded-2xl border bg-card p-4 text-sm">
          <p className="font-medium">This will permanently remove:</p>
          <ul className="mt-2 space-y-1 text-muted-foreground">
            <li>
              {stack.bookCount} {stack.bookCount === 1 ? "book" : "books"}
            </li>
            <li>
              {stack.childFolderCount}{" "}
              {stack.childFolderCount === 1 ? "nested stack" : "nested stacks"}
            </li>
          </ul>
          <p className="mt-3 text-muted-foreground">
            PDFs, generated images, highlights, notes, and RAG data are
            included.
          </p>
        </div>
      </DeleteStackDialog>

      <DropdownMenu>
        <DropdownMenuTrigger render={children} />
        <DropdownMenuContent align="end" className="w-36">
          <DropdownMenuItem onClick={() => setOpenRename(true)}>
            <PencilIcon />
            Rename
          </DropdownMenuItem>
          <DropdownMenuItem onClick={() => setOpenMove(true)}>
            <ArrowRightLeft />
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
