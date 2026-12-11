import { useSearchParams } from "next/navigation";

import { zodResolver } from "@hookform/resolvers/zod";
import { LoaderCircleIcon } from "lucide-react";
import { Controller, useForm } from "react-hook-form";
import type { z } from "zod";

import { Button } from "@loreline/ui/components/button";
import { Field, FieldError, FieldLabel } from "@loreline/ui/components/field";
import { Input } from "@loreline/ui/components/input";
import { toast } from "@loreline/ui/components/toast";

import {
  type TListFoldersResponse,
  useCreateFolder,
  useUpdateFolder,
} from "../../api";
import { createFolderSchema } from "../../schemas";

type FolderFormProps = {
  initialValues?: TListFoldersResponse["folders"][number];
  onSuccess?: () => void;
  onCancel?: () => void;
};

export const FolderForm = ({
  onSuccess,
  onCancel,
  initialValues,
}: FolderFormProps) => {
  const searchParams = useSearchParams();

  const createFolder = useCreateFolder();
  const updateFolder = useUpdateFolder();

  const form = useForm<z.infer<typeof createFolderSchema>>({
    resolver: zodResolver(createFolderSchema),
    defaultValues: {
      name: initialValues?.name ?? "",
      parentId: null,
    },
  });

  const isEdit = !!initialValues?.id;
  const isPending = createFolder.isPending || updateFolder.isPending;
  const folderId = searchParams.get("folderId") || null;

  function onSubmit(data: z.infer<typeof createFolderSchema>) {
    isEdit
      ? updateFolder.mutate(
          {
            folderId: initialValues.id,
            body: {
              name: data.name,
            },
          },
          {
            onSuccess: () => {
              toast.add({
                title: "Stack renamed successfully",
                type: "success",
              });
              form.reset();
              onSuccess?.();
            },
          },
        )
      : createFolder.mutate(
          {
            body: {
              name: data.name,
              parentId: folderId,
            },
          },
          {
            onSuccess: () => {
              toast.add({
                title: "Stack created successfully",
                type: "success",
              });
              form.reset();
              onSuccess?.();
            },
          },
        );
  }

  return (
    <form
      id="form-create-stack"
      onSubmit={form.handleSubmit(onSubmit)}
      className="space-y-4"
    >
      <Controller
        name="name"
        control={form.control}
        render={({ field, fieldState }) => (
          <Field data-invalid={fieldState.invalid}>
            <FieldLabel htmlFor="form-create-stack-name">Stack name</FieldLabel>
            <Input
              {...field}
              id="form-create-stack-name"
              aria-invalid={fieldState.invalid}
              placeholder="History"
            />
            {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
          </Field>
        )}
      />
      <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
        <Button
          type="button"
          variant="ghost"
          disabled={isPending}
          onClick={() => {
            form.reset();
            onCancel?.();
          }}
        >
          Cancel
        </Button>
        <Button type="submit" disabled={isPending}>
          {isPending && <LoaderCircleIcon className="animate-spin" />}
          {isEdit ? "Rename stack" : "Create stack"}
        </Button>
      </div>
    </form>
  );
};
