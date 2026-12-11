export type UploadStage = "idle" | "creating" | "uploading" | "completing";

export type DragPayload =
  | { readonly type: "book"; readonly id: string }
  | { readonly type: "stack"; readonly id: string };

export type DropPayload =
  | { readonly type: "shelf-target"; readonly id: "shelf" }
  | { readonly type: "stack-target"; readonly id: string };
