import { zodResolver } from "@hookform/resolvers/zod";
import { LoaderCircleIcon } from "lucide-react";
import { Controller, useForm } from "react-hook-form";
import type { z } from "zod";

import { Button } from "@loreline/ui/components/button";
import { Field, FieldError, FieldLabel } from "@loreline/ui/components/field";
import { Input } from "@loreline/ui/components/input";
import { toast } from "@loreline/ui/components/toast";

import { type TListBooksResponse, useUpdateBook } from "../../api";
import { updateBookSchema } from "../../schemas";

type UpdateBookFormProps = {
  onSuccess: () => void;
  onCancel: () => void;
  initialValues?: TListBooksResponse["data"][number];
};

export const UpdateBookForm = ({
  onSuccess,
  onCancel,
  initialValues,
}: UpdateBookFormProps) => {
  const { mutate, isPending } = useUpdateBook();

  const form = useForm<z.infer<typeof updateBookSchema>>({
    resolver: zodResolver(updateBookSchema),
    defaultValues: {
      title: initialValues?.title ?? "",
      author: initialValues?.author ?? "",
    },
  });

  function onSubmit(data: z.infer<typeof updateBookSchema>) {
    mutate(
      {
        bookId: initialValues?.id as string,
        body: {
          title: data.title,
          author: data.author,
        },
      },
      {
        onSuccess: () => {
          toast.add({
            title: "Book updated successfully",
            type: "success",
          });
          form.reset();
          onSuccess();
        },
      },
    );
  }

  return (
    <form
      id="form-add-book"
      className="space-y-4"
      onSubmit={form.handleSubmit(onSubmit)}
    >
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
      <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
        <Button
          type="button"
          variant="ghost"
          disabled={isPending}
          onClick={() => {
            form.reset();
            onCancel();
          }}
        >
          Cancel
        </Button>
        <Button type="submit" disabled={isPending}>
          {isPending && <LoaderCircleIcon className="animate-spin" />}
          Update book
        </Button>
      </div>
    </form>
  );
};
