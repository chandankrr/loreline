import { initContract } from "@ts-rest/core";
import { z } from "zod";

import { schemaWithPagination, ZBook, ZCreateBookPayload } from "@loreline/zod";

import { getSecurityMetadata } from "../utils.js";

const c = initContract();

const metadata = getSecurityMetadata();

export const bookContract = c.router(
  {
    createBook: {
      summary: "Create Book",
      path: "",
      method: "POST",
      description: "Create a new book",
      body: ZCreateBookPayload.pick({
        fileName: true,
        fileSize: true,
        contentType: true,
        title: true,
        author: true,
        folderId: true,
      })
        .partial()
        .required({
          fileName: true,
          fileSize: true,
          contentType: true,
        }),
      responses: {
        201: z.object({
          book: ZBook,
          uploadUrl: z.string().url(),
        }),
      },
      metadata: metadata,
    },

    listBooks: {
      summary: "List Books",
      path: "",
      method: "GET",
      description: "List books for a user",
      query: z.object({
        folderId: z.string().uuid().optional(),
        limit: z.number().optional(),
        cursor: z.string().optional(),
      }),
      responses: {
        200: schemaWithPagination(ZBook),
      },
      metadata: metadata,
    },

    getBook: {
      summary: "Get Book",
      path: "/:id",
      method: "GET",
      description: "Get a book by its ID",
      responses: {
        200: ZBook,
      },
      metadata: metadata,
    },

    updateBook: {
      summary: "Update Book",
      path: "/:id",
      method: "PATCH",
      description: "Update a book",
      body: ZBook.pick({
        title: true,
        author: true,
        lastPage: true,
        progress: true,
        lastOpenedAt: true,
      }).partial(),
      responses: {
        200: ZBook,
      },
      metadata: metadata,
    },

    deleteBook: {
      summary: "Delete Book",
      path: "/:id",
      method: "DELETE",
      description: "Delete a book",
      responses: {
        204: z.void(),
      },
      metadata: metadata,
    },

    moveBook: {
      summary: "Move Book",
      path: "/:id/move",
      method: "POST",
      description: "Move a book to a different destination",
      body: z.object({
        folderId: z.string().uuid().nullish(),
      }),
      responses: {
        200: ZBook,
      },
      metadata: metadata,
    },

    completeBook: {
      summary: "Complete Book",
      path: "/:id/complete",
      method: "POST",
      description: "Verifiy book upload and start book preparation",
      body: z.void(),
      responses: {
        202: ZBook,
      },
      metadata: metadata,
    },

    downloadBookUrl: {
      summary: "Download Book Url",
      path: "/:id/download-url",
      method: "GET",
      description: "Get book download presigned url",
      responses: {
        200: z.object({
          url: z.string().url(),
        }),
      },
      metadata: metadata,
    },
  },
  {
    pathPrefix: "/api/v1/books",
  },
);
