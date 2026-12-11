import { z } from "zod";

import { MAX_BOOK_FILE_SIZE, MAX_BOOK_FILE_SIZE_LABEL } from "./lib/constants";

export const createFolderSchema = z.object({
  name: z
    .string()
    .trim()
    .min(1, "Stack name cannot be empty")
    .max(30, "Stack name is too long (maximum 30 characters)"),
  parentId: z.string().nullish(),
});

export const createBookSchema = z.object({
  fileName: z
    .string()
    .trim()
    .min(1, "Choose a PDF to upload")
    .max(180, "Filename is too long (maximum 180 characters)")
    .refine(
      (name) => name.toLowerCase().endsWith(".pdf"),
      "Choose a PDF to upload",
    ),
  fileSize: z
    .number()
    .int()
    .positive()
    .max(
      MAX_BOOK_FILE_SIZE,
      `Selected file is too large (maximum ${MAX_BOOK_FILE_SIZE_LABEL})`,
    ),
  contentType: z.literal("application/pdf", {
    errorMap: () => ({ message: "Choose a PDF to upload." }),
  }),
  title: z.string().trim().max(180).optional(),
  author: z.string().trim().max(60).optional(),
  folderId: z.string().nullish(),
});

export const updateBookSchema = createBookSchema.pick({
  title: true,
  author: true,
});
