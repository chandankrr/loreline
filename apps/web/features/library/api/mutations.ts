import { useCallback, useRef, useState } from "react";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import axios from "axios";

import { toast } from "@loreline/ui/components/toast";

import { useApiClient } from "@/api/api-client";
import { showApiErrorToast } from "@/api/utils";

import { uploadFileToS3 } from "../lib/utils";
import type { UploadStage } from "../types";
import {
  completeBookUpload,
  createBook,
  createFolder,
  deleteBook,
  deleteFolder,
  moveBook,
  moveFolder,
  updateBook,
  updateFolder,
} from "./apis";
import { QUERY_KEYS } from "./query-utils";
import type {
  TCreateBookPayload,
  TCreateBookResponse,
  TCreateFolderPayload,
  TMoveBookPayload,
  TMoveFolderPayload,
  TUpdateBookPayload,
  TUpdateFolderPayload,
} from "./types";

/* -------------------- Folder mutations -------------------- */

export const useCreateFolder = () => {
  const api = useApiClient();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ body }: { body: TCreateFolderPayload }) =>
      createFolder({ api, data: body }),
    onSuccess: (_, { body }) => {
      queryClient.invalidateQueries({
        queryKey: [QUERY_KEYS.FOLDERS.LIST_FOLDERS, body.parentId],
      });
      queryClient.invalidateQueries({
        queryKey: [QUERY_KEYS.FOLDERS.GET_FOLDER_TREE],
      });
    },
    onError: (err) => {
      showApiErrorToast(err, "Failed to create folder");
    },
  });
};

export const useUpdateFolder = () => {
  const api = useApiClient();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({
      folderId,
      body,
    }: {
      folderId: string;
      body: TUpdateFolderPayload;
    }) => updateFolder({ api, id: folderId, data: body }),
    onSuccess: (_, { folderId }) => {
      queryClient.invalidateQueries({
        queryKey: [QUERY_KEYS.FOLDERS.LIST_FOLDERS],
      });
      queryClient.invalidateQueries({
        queryKey: [QUERY_KEYS.FOLDERS.GET_FOLDER, folderId],
      });
    },
    onError: (err) => {
      showApiErrorToast(err, "Failed to update folder");
    },
  });
};

export const useDeleteFolder = () => {
  const api = useApiClient();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ folderId }: { folderId: string }) =>
      deleteFolder({ api, id: folderId }),
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: [QUERY_KEYS.FOLDERS.LIST_FOLDERS],
      });
    },
    onError: (err) => {
      showApiErrorToast(err, "Failed to delete folder");
    },
  });
};

export const useMoveFolder = () => {
  const api = useApiClient();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({
      folderId,
      body,
    }: {
      folderId: string;
      body: TMoveFolderPayload;
    }) => moveFolder({ api, id: folderId, data: body }),
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: [QUERY_KEYS.FOLDERS.LIST_FOLDERS],
      });
    },
    onError: (err) => {
      showApiErrorToast(err, "Failed to move folder");
    },
  });
};

/* -------------------- Book mutations -------------------- */

export const useUploadBook = () => {
  const api = useApiClient();
  const queryClient = useQueryClient();

  const [stage, setStage] = useState<UploadStage>("idle");
  const [progress, setProgress] = useState(0);

  const abortRef = useRef<AbortController | null>(null);

  const mutation = useMutation({
    mutationFn: async ({
      file,
      body,
    }: {
      file: File;
      body: TCreateBookPayload;
    }) => {
      const controller = new AbortController();
      abortRef.current = controller;
      setProgress(0);

      // 1. create book record -> presigned upload url
      setStage("creating");
      let createdBook: TCreateBookResponse;
      try {
        createdBook = await createBook({ api, data: body });
      } catch (err) {
        showApiErrorToast(err, "Failed to create book");
        throw err;
      }

      // 2. upload straight to S3
      setStage("uploading");
      try {
        await uploadFileToS3({
          uploadUrl: createdBook.uploadUrl,
          file,
          contentType: body.contentType,
          onProgress: setProgress,
          signal: controller.signal,
        });
      } catch (err) {
        if (!axios.isCancel(err)) {
          toast.add({
            title: "Failed to upload book",
            description: "The book was created, but the file upload failed.",
            type: "error",
          });
        }
        throw err;
      }

      // 3. verify upload + enqueue processing job
      setStage("completing");
      try {
        return await completeBookUpload({ api, id: createdBook.book.id });
      } catch (err) {
        showApiErrorToast(err, "Failed to complete book upload");
        throw err;
      }
    },
    onSettled: () => {
      setStage("idle");
      abortRef.current = null;
      queryClient.invalidateQueries({
        queryKey: [QUERY_KEYS.BOOKS.LIST_BOOKS],
      });
    },
  });

  const cancel = useCallback(() => abortRef.current?.abort(), []);

  return {
    upload: mutation.mutate,
    uploadAsync: mutation.mutateAsync,
    isUploading: mutation.isPending,
    stage,
    progress,
    cancel,
  };
};

export const useUpdateBook = () => {
  const api = useApiClient();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({
      bookId,
      body,
    }: {
      bookId: string;
      body: TUpdateBookPayload;
    }) => updateBook({ api, id: bookId, data: body }),
    onSuccess: (_, { bookId }) => {
      queryClient.invalidateQueries({
        queryKey: [QUERY_KEYS.BOOKS.LIST_BOOKS],
      });
      queryClient.invalidateQueries({
        queryKey: [QUERY_KEYS.BOOKS.GET_BOOK, bookId],
      });
    },
    onError: (err) => {
      showApiErrorToast(err, "Failed to update book");
    },
  });
};

export const useDeleteBook = () => {
  const api = useApiClient();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ bookId }: { bookId: string }) =>
      deleteBook({ api, id: bookId }),
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: [QUERY_KEYS.BOOKS.LIST_BOOKS],
      });
    },
    onError: (err) => {
      showApiErrorToast(err, "Failed to delete book");
    },
  });
};

export const useMoveBook = () => {
  const api = useApiClient();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({
      bookId,
      body,
    }: {
      bookId: string;
      body: TMoveBookPayload;
    }) => moveBook({ api, id: bookId, data: body }),
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: [QUERY_KEYS.FOLDERS.LIST_FOLDERS],
      });
    },
    onError: (err) => {
      showApiErrorToast(err, "Failed to move folder");
    },
  });
};
