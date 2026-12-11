import { useEffect, useState } from "react";

export function getSafeRedirect(
  redirect: string | null,
  fallback = "/library",
) {
  if (!redirect) return fallback;
  if (!redirect.startsWith("/") || redirect.startsWith("//")) {
    return fallback;
  }
  return redirect;
}

export function useDebouncedValue<T>(value: T, delay: number) {
  const [debounced, setDebounced] = useState(value);

  useEffect(() => {
    const id = setTimeout(() => setDebounced(value), delay);
    return () => clearTimeout(id);
  }, [value, delay]);

  return debounced;
}
