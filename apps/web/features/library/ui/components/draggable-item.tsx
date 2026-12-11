import { useDraggable } from "@dnd-kit/react";

import { cn } from "@loreline/ui/lib/utils";

import type { DragPayload } from "../../types";

type DraggableItemProps = {
  id: string;
  data: DragPayload;
  className?: string;
  children: (handleRef: (element: Element | null) => void) => React.ReactNode;
};

export function DraggableItem({
  id,
  data,
  className,
  children,
}: DraggableItemProps) {
  const { ref, handleRef, isDragging } = useDraggable<DragPayload>({
    id,
    data,
  });
  return (
    <div ref={ref} className={cn(className, isDragging && "opacity-60")}>
      {children(handleRef)}
    </div>
  );
}
