import { debounce, parseAsString, useQueryStates } from "nuqs";

import { SEARCH_DEBOUNCE_MS } from "@/lib/constants";

export const useLibraryFilters = () => {
  return useQueryStates({
    search: parseAsString.withDefault("").withOptions({
      limitUrlUpdates: debounce(SEARCH_DEBOUNCE_MS),
      clearOnDefault: true,
    }),
  });
};
