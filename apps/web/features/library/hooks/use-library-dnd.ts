import { useState } from "react";

import type { DragEndEvent, DragStartEvent } from "@dnd-kit/dom";

import { type TListFoldersResponse, useMoveBook, useMoveFolder } from "../api";
import type { DragPayload } from "../types";

export function useLibraryDnd({
  folderId,
  folders,
}: {
  folderId: string | null;
  folders: TListFoldersResponse["folders"];
}) {
  const [activeDrag, setActiveDrag] = useState<DragPayload | null>(null);
  const { mutate: moveBook } = useMoveBook();
  const { mutate: moveFolder } = useMoveFolder();

  function onDragStart(event: DragStartEvent) {
    const payload = event.operation.source?.data;
    if (
      payload &&
      (payload.type === "book" || payload.type === "stack") &&
      typeof payload.id === "string"
    ) {
      setActiveDrag({ type: payload.type, id: payload.id });
    }
  }

  function onDragEnd(event: DragEndEvent) {
    setActiveDrag(null);
    if (event.canceled) return;
    const source = event.operation.source?.data;
    const target = event.operation.target?.data;
    if (!source || !target) return;

    const destinationId =
      target.type === "shelf-target"
        ? null
        : target.type === "stack-target" && typeof target.id === "string"
          ? target.id
          : undefined;
    if (destinationId === undefined) return;

    if (source.type === "book" && typeof source.id === "string") {
      if (destinationId !== folderId)
        moveBook({
          bookId: source.id,
          body: {
            folderId: destinationId,
          },
        });
      return;
    }

    if (source.type === "stack" && typeof source.id === "string") {
      const sourceFolder = folders.find((folder) => folder.id === source.id);
      if (
        destinationId !== source.id &&
        destinationId !== sourceFolder?.parentId
      ) {
        moveFolder({
          folderId: source.id,
          body: {
            parentId: destinationId,
          },
        });
      }
    }
  }

  return { activeDrag, onDragStart, onDragEnd };
}
