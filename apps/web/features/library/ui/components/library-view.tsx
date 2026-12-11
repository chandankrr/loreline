"use client";

import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useState } from "react";

import { DragDropProvider } from "@dnd-kit/react";

import { useBooks, useFolderBreadcrumb, useFolders } from "../../api";
import { useLibraryDnd } from "../../hooks/use-library-dnd";
import { dragSensors } from "../../lib/sensors";
import { BookGrid } from "./book-grid";
import { LibraryActions } from "./library-actions";
import { LibraryHeader } from "./library-header";
import { LibraryToolbar } from "./library-toolbar";
import { ShelfBreadcrumb } from "./shelf-breadcrumb";
import { StackGrid } from "./stack-grid";

export const LibraryView = () => {
  const searchParams = useSearchParams();
  const pathname = usePathname();
  const router = useRouter();

  const [bookOpen, setBookOpen] = useState(false);
  const [folderOpen, setFolderOpen] = useState(false);

  const folderId = searchParams.get("folderId") || null;

  const {
    data: breadcrumbData,
    isLoading: isLoadingBreadcrumb,
    isError: isErrorBreadcrumb,
  } = useFolderBreadcrumb({ id: folderId as string });
  const {
    data: foldersData,
    isLoading: isLoadingFolders,
    isError: isErrorFolders,
    refetch: refetchFolders,
    isRefetching: isRefetchingFolders,
  } = useFolders({ query: { ...(folderId ? { parentId: folderId } : {}) } });
  const {
    data: booksData,
    isLoading: isLoadingBooks,
    isError: isErrorBooks,
    refetch: refetchBooks,
    isRefetching: isRefetchingBooks,
    hasNextPage,
    fetchNextPage,
    isFetchingNextPage,
  } = useBooks({ query: { ...(folderId ? { folderId } : {}), limit: 12 } });

  const folders = foldersData?.folders ?? [];
  const books = booksData?.pages.flatMap((page) => page.data) ?? [];

  const { activeDrag, onDragStart, onDragEnd } = useLibraryDnd({
    folderId,
    folders,
  });

  function selectFolder(nextFolderId: string) {
    const params = new URLSearchParams(searchParams.toString());
    params.set("folderId", nextFolderId);
    router.push(`${pathname}?${params}`, { scroll: false });
  }

  function folderHref(nextFolderId: string) {
    const params = new URLSearchParams(searchParams.toString());
    params.set("folderId", nextFolderId);
    return `${pathname}?${params}`;
  }

  function returnToShelf() {
    const params = new URLSearchParams(searchParams.toString());
    params.delete("folderId");
    const query = params.toString();
    router.push(query ? `${pathname}?${query}` : pathname, { scroll: false });
  }

  return (
    <div className="min-h-screen bg-background">
      <LibraryHeader />

      <DragDropProvider
        sensors={dragSensors}
        onDragStart={onDragStart}
        onDragEnd={onDragEnd}
      >
        <main
          data-dragging={activeDrag?.type}
          className="mx-auto max-w-7xl px-4 py-10 sm:py-16"
        >
          <LibraryActions
            folderOpen={folderOpen}
            onFolderOpenChange={setFolderOpen}
            bookOpen={bookOpen}
            onBookOpenChange={setBookOpen}
          />

          <LibraryToolbar />

          <ShelfBreadcrumb
            hasFolder={!!folderId}
            folders={breadcrumbData?.breadcrumb ?? []}
            isLoading={isLoadingBreadcrumb}
            isError={isErrorBreadcrumb}
            onSelectFolder={selectFolder}
            onReturnToShelf={returnToShelf}
          />

          <StackGrid
            stacks={folders}
            isLoading={isLoadingFolders}
            isError={isErrorFolders}
            isRetrying={isRefetchingFolders}
            onRetry={refetchFolders}
            getStackHref={folderHref}
          />

          <BookGrid
            books={books}
            isLoading={isLoadingBooks}
            isError={isErrorBooks}
            isRetrying={isRefetchingBooks}
            onRetry={refetchBooks}
            hasNextPage={hasNextPage}
            fetchNextPage={fetchNextPage}
            isFetchingNextPage={isFetchingNextPage}
            onBookOpenChange={setBookOpen}
            folderCount={folders.length}
          />
        </main>
      </DragDropProvider>
    </div>
  );
};
