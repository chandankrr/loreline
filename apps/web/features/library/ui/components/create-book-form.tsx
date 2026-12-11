import { useSearchParams } from "next/navigation";
import { type ChangeEvent, useRef, useState } from "react";

import { zodResolver } from "@hookform/resolvers/zod";
import { FileTextIcon, LoaderCircleIcon, UploadCloudIcon } from "lucide-react";
import { Controller, useForm } from "react-hook-form";
import type { z } from "zod";

import { Button } from "@loreline/ui/components/button";
import { Field, FieldError, FieldLabel } from "@loreline/ui/components/field";
import { Input } from "@loreline/ui/components/input";
import { Label } from "@loreline/ui/components/label";
import { toast } from "@loreline/ui/components/toast";
import { cn } from "@loreline/ui/lib/utils";

import { useUploadBook } from "../../api";
import { MAX_BOOK_FILE_SIZE_LABEL } from "../../lib/constants";
import { formatFileSize } from "../../lib/utils";
import { createBookSchema } from "../../schemas";
import type { UploadStage } from "../../types";

type CreateBookFormProps = {
  onSuccess: () => void;
  onCancel: () => void;
};

export const CreateBookForm = ({
  onSuccess,
  onCancel,
}: CreateBookFormProps) => {
  const searchParams = useSearchParams();

  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const { upload, isUploading, stage } = useUploadBook();

  const form = useForm<z.infer<typeof createBookSchema>>({
    resolver: zodResolver(createBookSchema),
    defaultValues: {
      fileName: "",
      title: "",
      author: "",
      folderId: null,
    },
  });

  const folderId = searchParams.get("folderId") || null;

  const stageLabel: Record<UploadStage, string> = {
    idle: "Add to library",
    creating: "Preparing...",
    uploading: "Uploading...",
    completing: "Finalizing...",
  };

  function changeFile(event: ChangeEvent<HTMLInputElement>) {
    const file = event.currentTarget.files?.[0] ?? null;
    setSelectedFile(file);

    form.setValue("fileName", file?.name ?? "", { shouldValidate: true });
    form.setValue("fileSize", file?.size ?? 0, { shouldValidate: true });
    form.setValue("contentType", (file?.type ?? "") as "application/pdf", {
      shouldValidate: true,
    });
  }

  function onSubmit(data: z.infer<typeof createBookSchema>) {
    if (!selectedFile) return;

    upload(
      {
        file: selectedFile,
        body: {
          ...data,
          title: data.title || undefined,
          author: data.author || undefined,
          folderId,
        },
      },
      {
        onSuccess: () => {
          toast.add({
            title: "Book added. We're reading it now.",
            type: "success",
          });
          setSelectedFile(null);
          form.reset();
          if (inputRef.current) inputRef.current.value = "";
          onSuccess();
        },
      },
    );
  }

  const fileError =
    form.formState.errors.fileName ??
    form.formState.errors.fileSize ??
    form.formState.errors.contentType;

  return (
    <form
      id="form-add-book"
      onSubmit={form.handleSubmit(onSubmit)}
      className="space-y-4"
    >
      <div className="space-y-4">
        <Label htmlFor="form-add-book-file">PDF file</Label>
        <label
          htmlFor="form-add-book-file"
          className={cn(
            "flex min-h-36 cursor-pointer flex-col items-center justify-center rounded-2xl border border-dashed px-6 text-center transition-colors hover:bg-control",
            selectedFile ? "border-brand-ink/35 bg-brand-ink/5" : "bg-card",
          )}
        >
          {selectedFile ? (
            <>
              <FileTextIcon className="mb-3 size-6 text-brand-ink" />
              <span className="max-w-full truncate font-medium text-sm">
                {selectedFile.name}
              </span>
              <span className="mt-1 text-muted-foreground text-xs">
                {formatFileSize(selectedFile.size)} · Choose another PDF
              </span>
            </>
          ) : (
            <>
              <UploadCloudIcon className="mb-3 size-6 text-brand-ink" />
              <span className="font-medium text-sm">Choose a PDF</span>
              <span className="mt-1 text-muted-foreground text-xs">
                Up to {MAX_BOOK_FILE_SIZE_LABEL}
              </span>
            </>
          )}
        </label>
        <Input
          ref={inputRef}
          id="form-add-book-file"
          type="file"
          accept="application/pdf,.pdf"
          className="sr-only"
          onChange={changeFile}
        />
        {fileError && (
          <p className="text-destructive text-sm">{fileError.message}</p>
        )}
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        <Controller
          name="title"
          control={form.control}
          render={({ field, fieldState }) => (
            <Field data-invalid={fieldState.invalid}>
              <FieldLabel htmlFor="form-add-book-title">
                Title <span className="text-muted-foreground">(optional)</span>
              </FieldLabel>
              <Input
                {...field}
                id="form-add-book-title"
                aria-invalid={fieldState.invalid}
                placeholder="Detected from filename"
              />
              {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
            </Field>
          )}
        />
        <Controller
          name="author"
          control={form.control}
          render={({ field, fieldState }) => (
            <Field data-invalid={fieldState.invalid}>
              <FieldLabel htmlFor="form-add-book-author">
                Author <span className="text-muted-foreground">(optional)</span>
              </FieldLabel>
              <Input
                {...field}
                id="form-add-book-author"
                aria-invalid={fieldState.invalid}
                placeholder="Author name"
              />
              {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
            </Field>
          )}
        />
      </div>
      <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
        <Button
          type="button"
          variant="ghost"
          disabled={isUploading}
          onClick={() => {
            setSelectedFile(null);
            if (inputRef.current) inputRef.current.value = "";
            form.reset();
            onCancel();
          }}
        >
          Cancel
        </Button>
        <Button type="submit" disabled={isUploading}>
          {isUploading && <LoaderCircleIcon className="animate-spin" />}
          {stageLabel[stage]}
        </Button>
      </div>
    </form>
  );
};
