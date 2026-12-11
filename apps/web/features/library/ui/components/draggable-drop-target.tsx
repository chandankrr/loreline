import { useCallback } from "react";

import { useDraggable, useDroppable } from "@dnd-kit/react";

import { cn } from "@loreline/ui/lib/utils";

import type { DragPayload, DropPayload } from "../../types";

type DraggableDropTargetProps = {
  id: string;
  data: DragPayload;
  dropId: string;
  dropData: DropPayload;
  className?: string;
  children: (handleRef: (element: Element | null) => void) => React.ReactNode;
};

export function DraggableDropTarget({
  id,
  data,
  dropId,
  dropData,
  className,
  children,
}: DraggableDropTargetProps) {
  const {
    ref: draggableRef,
    handleRef,
    isDragging,
  } = useDraggable<DragPayload>({
    id,
    data,
  });
  const { ref: droppableRef, isDropTarget } = useDroppable<DropPayload>({
    id: dropId,
    data: dropData,
  });
  const setRefs = useCallback(
    (element: Element | null) => {
      draggableRef(element);
      droppableRef(element);
    },
    [draggableRef, droppableRef],
  );
  return (
    <div
      ref={setRefs}
      className={cn(
        className,
        isDragging && "opacity-60",
        isDropTarget && "bg-brand-soft ring-2 ring-brand-ink",
      )}
    >
      {children(handleRef)}
    </div>
  );
}
