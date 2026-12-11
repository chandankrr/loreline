import { useInfiniteQuery, useQuery } from "@tanstack/react-query";

import { useApiClient } from "@/api/api-client";

import {
  downloadBookUrl,
  getBook,
  getFolder,
  getFolderBreadcrumb,
  getFolderTree,
  listBooks,
  listFolders,
} from "./apis";
import { QUERY_KEYS } from "./query-utils";
import type { TListBooksQuery, TListFoldersQuery } from "./types";

/* -------------------- Folder queries -------------------- */

export const useFolders = ({ query }: { query?: TListFoldersQuery } = {}) => {
  const api = useApiClient();

  return useQuery({
    queryKey: [QUERY_KEYS.FOLDERS.LIST_FOLDERS, query?.parentId],
    queryFn: () => listFolders({ api, query }),
  });
};

export const useFolder = ({
  id,
  enabled = true,
}: {
  id: string;
  enabled?: boolean;
}) => {
  const api = useApiClient();

  return useQuery({
    queryKey: [QUERY_KEYS.FOLDERS.GET_FOLDER, id],
    queryFn: () => getFolder({ api, id }),
    enabled: enabled && !!id,
  });
};

export const useFolderBreadcrumb = ({
  id,
  enabled = true,
}: {
  id: string;
  enabled?: boolean;
}) => {
  const api = useApiClient();

  return useQuery({
    queryKey: [QUERY_KEYS.FOLDERS.GET_FOLDER_BREADCRUMB, id],
    queryFn: () => getFolderBreadcrumb({ api, id }),
    enabled: enabled && !!id,
  });
};

export const useFolderTree = () => {
  const api = useApiClient();

  return useQuery({
    queryKey: [QUERY_KEYS.FOLDERS.GET_FOLDER_TREE],
    queryFn: () => getFolderTree({ api }),
  });
};

/* -------------------- Book queries -------------------- */

export const useBooks = ({ query }: { query?: TListBooksQuery } = {}) => {
  const api = useApiClient();

  return useInfiniteQuery({
    queryKey: [QUERY_KEYS.BOOKS.LIST_BOOKS, query],
    queryFn: ({ pageParam }) =>
      listBooks({
        api,
        query: {
          ...query,
          cursor: pageParam ?? undefined,
        },
      }),
    initialPageParam: null as string | null,
    getNextPageParam: (lastPage) =>
      lastPage.hasMore ? lastPage.nextCursor : undefined,
    refetchInterval: (query) => {
      const hasActiveWork = query.state.data?.pages.some((page) =>
        page.data.some(
          (book) =>
            book.status === "processing" ||
            book.indexingStatus === "pending" ||
            book.indexingStatus === "indexing",
        ),
      );
      return hasActiveWork ? 10_000 : false;
    },
  });
};

export const useBook = ({
  id,
  enabled = true,
}: {
  id: string;
  enabled?: boolean;
}) => {
  const api = useApiClient();

  return useQuery({
    queryKey: [QUERY_KEYS.BOOKS.GET_BOOK, id],
    queryFn: () => getBook({ api, id }),
    enabled: enabled && !!id,
  });
};

export const useDownloadBookUrl = ({
  id,
  enabled = true,
}: {
  id: string;
  enabled?: boolean;
}) => {
  const api = useApiClient();

  return useQuery({
    queryKey: [QUERY_KEYS.BOOKS.DOWNLOAD_BOOK_URL, id],
    queryFn: () => downloadBookUrl({ api, id }),
    enabled: enabled && !!id,
  });
};
