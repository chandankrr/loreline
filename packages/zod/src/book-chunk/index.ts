import { z } from "zod";

export const ZBookChunk = z.object({
  id: z.string().uuid(),
  bookId: z.string().uuid(),
  userId: z.string().uuid(),
  pageStart: z.number(),
  pageEnd: z.number(),
  content: z.string(),
  searchVector: z.string().nullable(),
  embedding: z.array(z.number()).nullable(),
  createdAt: z.string(),
});
