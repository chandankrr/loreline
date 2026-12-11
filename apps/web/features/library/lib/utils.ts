import axios from "axios";

import type { TGetFolderTreeResponse, TListBooksResponse } from "../api";

export async function uploadFileToS3({
  uploadUrl,
  file,
  contentType,
  onProgress,
  signal,
}: {
  uploadUrl: string;
  file: File;
  contentType: string;
  onProgress?: (percent: number) => void;
  signal?: AbortSignal;
}) {
  await axios.put(uploadUrl, file, {
    headers: { "Content-Type": contentType },
    signal,
    onUploadProgress: (e) => {
      if (e.total) onProgress?.(Math.round((e.loaded / e.total) * 100));
    },
  });
}

export function formatFileSize(bytes: number) {
  const megabytes = bytes / (1024 * 1024);
  if (megabytes >= 0.1) return `${megabytes.toFixed(1)} MB`;
  return `${Math.max(1, Math.ceil(bytes / 1024))} KB`;
}

export function indexingPercent(book: TListBooksResponse["data"][number]) {
  if (book.indexingStatus === "ready") return 100;
  if (book.totalChunks === 0) return 0;
  return Math.round((book.indexedChunks / book.totalChunks) * 100);
}

export function flattenFolderTree(
  nodes: TGetFolderTreeResponse["tree"],
  depth = 0,
): Array<{
  folder: Omit<TGetFolderTreeResponse["tree"][number], "children">;
  depth: number;
}> {
  return nodes.flatMap((node) => [
    { folder: node, depth },
    ...flattenFolderTree(node.children, depth + 1),
  ]);
}

export function collectFolderIds(
  node: TGetFolderTreeResponse["tree"][number],
): string[] {
  return [node.id, ...node.children.flatMap(collectFolderIds)];
}

export function getExcludedFolderIds(
  nodes: TGetFolderTreeResponse["tree"],
  targetId: string,
): Set<string> {
  for (const node of nodes) {
    if (node.id === targetId) return new Set(collectFolderIds(node));
    const nested = getExcludedFolderIds(node.children, targetId);
    if (nested.size > 0) return nested;
  }
  return new Set();
}
