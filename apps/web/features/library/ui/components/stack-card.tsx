import Link from "next/link";

import { EllipsisIcon, FolderIcon, GripVerticalIcon } from "lucide-react";

import { Button } from "@loreline/ui/components/button";

import type { TListFoldersResponse } from "../../api";
import { DraggableDropTarget } from "./draggable-drop-target";
import { StackActions } from "./stack-actions";

type StackCardProps = {
  stack: TListFoldersResponse["folders"][number];
  href: string;
};

export const StackCard = ({ stack, href }: StackCardProps) => {
  return (
    <DraggableDropTarget
      id={`stack:${stack.id}`}
      data={{ type: "stack", id: stack.id }}
      dropId={`stack-target:${stack.id}`}
      dropData={{ type: "stack-target", id: stack.id }}
      className="flex min-w-0 items-center gap-1 rounded-xl border bg-card p-2"
    >
      {(handleRef) => (
        <>
          <button
            ref={handleRef}
            type="button"
            data-drag-handle
            aria-label={`Drag ${stack.name}`}
            className="grid size-7 shrink-0 cursor-grab place-items-center rounded-md text-muted-foreground hover:bg-control hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring active:cursor-grabbing"
          >
            <GripVerticalIcon className="size-4" />
          </button>
          <Link
            href={href}
            scroll={false}
            className="flex min-w-0 flex-1 items-center gap-3 p-2"
          >
            <FolderIcon className="size-5 shrink-0 text-brand-ink" />
            <span className="min-w-0 flex-1">
              <span
                title={stack.name}
                className="block truncate font-semibold text-sm"
              >
                {stack.name}
              </span>
              <span className="block truncate text-[0.65rem] text-muted-foreground">
                {stack.bookCount ?? 0} books · {stack.childFolderCount ?? 0}{" "}
                stacks
              </span>
            </span>
          </Link>
          <StackActions stack={stack}>
            <Button
              size="icon-sm"
              variant="ghost"
              aria-label={`Actions for ${stack.name}`}
            >
              <EllipsisIcon />
            </Button>
          </StackActions>
        </>
      )}
    </DraggableDropTarget>
  );
};
