import type { TApiClient } from "@/api/api-client";

import type {
  TCompleteBookUploadResponse,
  TCreateBookPayload,
  TCreateBookResponse,
  TCreateFolderPayload,
  TCreateFolderResponse,
  TDownloadBookUrlResponse,
  TGetBookResponse,
  TGetFolderBreadcrumbResponse,
  TGetFolderResponse,
  TGetFolderTreeResponse,
  TListBooksQuery,
  TListBooksResponse,
  TListFoldersQuery,
  TListFoldersResponse,
  TMoveBookPayload,
  TMoveBookResponse,
  TMoveFolderPayload,
  TMoveFolderResponse,
  TUpdateBookPayload,
  TUpdateBookResponse,
  TUpdateFolderPayload,
} from "./types";

/* -------------------- APIs for folder -------------------- */
export const createFolder = async ({
  api,
  data,
}: {
  api: TApiClient;
  data: TCreateFolderPayload;
}): Promise<TCreateFolderResponse> => {
  const res = await api.folder.createFolder({
    body: data,
  });

  if (res.status === 201) {
    return res.body;
  }

  throw res.body;
};

export const listFolders = async ({
  api,
  query,
}: {
  api: TApiClient;
  query?: TListFoldersQuery;
}): Promise<TListFoldersResponse> => {
  const res = await api.folder.listFolders({ query });

  if (res.status === 200) {
    return res.body;
  }

  throw res.body;
};

export const getFolder = async ({
  api,
  id,
}: {
  api: TApiClient;
  id: string;
}): Promise<TGetFolderResponse> => {
  const res = await api.folder.getFolder({ params: { id } });

  if (res.status === 200) {
    return res.body;
  }

  throw res.body;
};

export const updateFolder = async ({
  api,
  id,
  data,
}: {
  api: TApiClient;
  id: string;
  data: TUpdateFolderPayload;
}): Promise<TCreateFolderResponse> => {
  const res = await api.folder.updateFolder({ params: { id }, body: data });

  if (res.status === 200) {
    return res.body;
  }

  throw res.body;
};

export const moveFolder = async ({
  api,
  id,
  data,
}: {
  api: TApiClient;
  id: string;
  data: TMoveFolderPayload;
}): Promise<TMoveFolderResponse> => {
  const res = await api.folder.moveFolder({ params: { id }, body: data });

  if (res.status === 200) {
    return res.body;
  }

  throw res.body;
};

export const deleteFolder = async ({
  api,
  id,
}: {
  api: TApiClient;
  id: string;
}): Promise<void> => {
  const res = await api.folder.deleteFolder({ params: { id } });

  if (res.status !== 204) {
    throw res.body;
  }
};

export const getFolderBreadcrumb = async ({
  api,
  id,
}: {
  api: TApiClient;
  id: string;
}): Promise<TGetFolderBreadcrumbResponse> => {
  const res = await api.folder.getFolderBreadcrumb({ params: { id } });

  if (res.status === 200) {
    return res.body;
  }

  throw res.body;
};

export const getFolderTree = async ({
  api,
}: {
  api: TApiClient;
}): Promise<TGetFolderTreeResponse> => {
  const res = await api.folder.getFolderTree();

  if (res.status === 200) {
    return res.body;
  }

  throw res.body;
};

/* -------------------- APIs for book -------------------- */
export const createBook = async ({
  api,
  data,
}: {
  api: TApiClient;
  data: TCreateBookPayload;
}): Promise<TCreateBookResponse> => {
  const res = await api.book.createBook({
    body: data,
  });

  if (res.status === 201) {
    return res.body;
  }

  throw res.body;
};

export const listBooks = async ({
  api,
  query,
}: {
  api: TApiClient;
  query?: TListBooksQuery;
}): Promise<TListBooksResponse> => {
  const res = await api.book.listBooks({ query });

  if (res.status === 200) {
    return res.body;
  }

  throw res.body;
};

export const getBook = async ({
  api,
  id,
}: {
  api: TApiClient;
  id: string;
}): Promise<TGetBookResponse> => {
  const res = await api.book.getBook({ params: { id } });

  if (res.status === 200) {
    return res.body;
  }

  throw res.body;
};

export const updateBook = async ({
  api,
  id,
  data,
}: {
  api: TApiClient;
  id: string;
  data: TUpdateBookPayload;
}): Promise<TUpdateBookResponse> => {
  const res = await api.book.updateBook({ params: { id }, body: data });

  if (res.status === 200) {
    return res.body;
  }

  throw res.body;
};

export const moveBook = async ({
  api,
  id,
  data,
}: {
  api: TApiClient;
  id: string;
  data: TMoveBookPayload;
}): Promise<TMoveBookResponse> => {
  const res = await api.book.moveBook({ params: { id }, body: data });

  if (res.status === 200) {
    return res.body;
  }

  throw res.body;
};

export const deleteBook = async ({
  api,
  id,
}: {
  api: TApiClient;
  id: string;
}): Promise<void> => {
  const res = await api.book.deleteBook({ params: { id } });

  if (res.status !== 204) {
    throw res.body;
  }
};

export const completeBookUpload = async ({
  api,
  id,
}: {
  api: TApiClient;
  id: string;
}): Promise<TCompleteBookUploadResponse> => {
  const res = await api.book.completeBook({
    params: { id },
    body: undefined,
  });

  if (res.status === 202) {
    return res.body;
  }

  throw res.body;
};

export const downloadBookUrl = async ({
  api,
  id,
}: {
  api: TApiClient;
  id: string;
}): Promise<TDownloadBookUrlResponse> => {
  const res = await api.book.downloadBookUrl({ params: { id } });

  if (res.status === 200) {
    return res.body;
  }

  throw res.body;
};
