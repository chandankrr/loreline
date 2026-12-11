import { useDroppable } from "@dnd-kit/react";

import { cn } from "@loreline/ui/lib/utils";

import type { DropPayload } from "../../types";

type DropTargetProps = {
  id: string;
  data: DropPayload;
  className?: string;
  children: React.ReactNode;
};

export const DropTarget = ({
  id,
  data,
  className,
  children,
}: DropTargetProps) => {
  const { ref, isDropTarget } = useDroppable<DropPayload>({ id, data });

  return (
    <div
      ref={ref}
      className={cn(
        className,
        isDropTarget && "bg-brand-soft ring-2 ring-brand-ink",
      )}
    >
      {children}
    </div>
  );
};
