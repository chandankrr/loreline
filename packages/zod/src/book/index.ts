import { z } from "zod";

export const ZBookStatus = z.enum(["processing", "ready", "failed"]);
export const ZBookIndexingStatus = z.enum([
  "pending",
  "indexing",
  "ready",
  "failed",
]);

export const ZBook = z.object({
  id: z.string().uuid(),
  userId: z.string().uuid(),
  folderId: z.string().uuid().nullable(),
  title: z.string(),
  author: z.string().nullable(),
  objectKey: z.string(),
  originalFilename: z.string(),
  mimeType: z.string(),
  fileSize: z.number(),
  pageCount: z.number(),
  status: ZBookStatus,
  indexingStatus: ZBookIndexingStatus,
  totalChunks: z.number(),
  indexedChunks: z.number(),
  indexingAttempts: z.number(),
  indexingError: z.string().nullable(),
  indexingUpdatedAt: z.string(),
  lastPage: z.number(),
  progress: z.number(),
  errorMessage: z.string().nullable(),
  lastOpenedAt: z.string(),
  createdAt: z.string(),
  updatedAt: z.string(),
});

export const ZCreateBookPayload = ZBook.pick({
  fileSize: true,
  title: true,
  author: true,
  folderId: true,
}).extend({
  fileName: z.string(),
  contentType: z.string(),
});

export const ZCreateBookResponse = z.object({
  book: ZBook,
  uploadUrl: z.string().url(),
});
