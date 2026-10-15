import { z } from "zod";

export type PaginatedResponse<T> = {
  data: T[];
  nextCursor: string;
  hasMore: boolean;
};

export const schemaWithPagination = <T>(
  schema: z.ZodSchema<T>,
): z.ZodSchema<PaginatedResponse<T>> =>
  z.object({
    data: z.array(schema),
    nextCursor: z.string(),
    hasMore: z.boolean(),
  });

export const ZMessageResponse = z.object({
  message: z.string(),
});
