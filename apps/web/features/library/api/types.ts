import type { ServerInferResponseBody } from "@ts-rest/core";

import type { apiContract } from "@loreline/openapi/contracts";

import type { TRequests } from "@/api/types";

/* -------------------- Types for folder -------------------- */

export type TCreateFolderPayload = TRequests["folder"]["createFolder"]["body"];
export type TCreateFolderResponse = ServerInferResponseBody<
  typeof apiContract.folder.createFolder,
  201
>;

export type TListFoldersQuery = TRequests["folder"]["listFolders"]["query"];
export type TListFoldersResponse = ServerInferResponseBody<
  typeof apiContract.folder.listFolders,
  200
>;

export type TGetFolderResponse = ServerInferResponseBody<
  typeof apiContract.folder.getFolder,
  200
>;

export type TUpdateFolderPayload = TRequests["folder"]["updateFolder"]["body"];
export type TUpdateFolderResponse = ServerInferResponseBody<
  typeof apiContract.folder.updateFolder,
  200
>;

export type TMoveFolderPayload = TRequests["folder"]["moveFolder"]["body"];
export type TMoveFolderResponse = ServerInferResponseBody<
  typeof apiContract.folder.moveFolder,
  200
>;

export type TGetFolderBreadcrumbResponse = ServerInferResponseBody<
  typeof apiContract.folder.getFolderBreadcrumb,
  200
>;

export type TGetFolderTreeResponse = ServerInferResponseBody<
  typeof apiContract.folder.getFolderTree,
  200
>;

/* -------------------- Types for book -------------------- */

export type TCreateBookPayload = TRequests["book"]["createBook"]["body"];
export type TCreateBookResponse = ServerInferResponseBody<
  typeof apiContract.book.createBook,
  201
>;

export type TListBooksQuery = TRequests["book"]["listBooks"]["query"];
export type TListBooksResponse = ServerInferResponseBody<
  typeof apiContract.book.listBooks,
  200
>;

export type TGetBookResponse = ServerInferResponseBody<
  typeof apiContract.book.getBook,
  200
>;

export type TUpdateBookPayload = TRequests["book"]["updateBook"]["body"];
export type TUpdateBookResponse = ServerInferResponseBody<
  typeof apiContract.book.updateBook,
  200
>;

export type TMoveBookPayload = TRequests["book"]["moveBook"]["body"];
export type TMoveBookResponse = ServerInferResponseBody<
  typeof apiContract.book.moveBook,
  200
>;

export type TCompleteBookUploadResponse = ServerInferResponseBody<
  typeof apiContract.book.completeBook,
  202
>;

export type TDownloadBookUrlResponse = ServerInferResponseBody<
  typeof apiContract.book.downloadBookUrl,
  200
>;
