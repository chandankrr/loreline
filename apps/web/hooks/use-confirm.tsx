import { type ComponentProps, type JSX, useState } from "react";

import { Button } from "@loreline/ui/components/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@loreline/ui/components/dialog";
import { Input } from "@loreline/ui/components/input";
import { Label } from "@loreline/ui/components/label";

type ConfirmVariant = ComponentProps<typeof Button>["variant"];

type ConfirmDialogProps = {
  children?: React.ReactNode;
};

type ConfirmOptions = {
  resourceName?: string;
};

type PendingConfirm = {
  resolve: (value: boolean) => void;
  resourceName?: string;
};

type ConfirmDialogBodyProps = {
  title: string;
  message: string;
  variant: ConfirmVariant;
  resourceName?: string;
  onConfirm: () => void;
  onCancel: () => void;
  children?: React.ReactNode;
};

const ConfirmDialogBody = ({
  title,
  message,
  variant,
  resourceName,
  onConfirm,
  onCancel,
  children,
}: ConfirmDialogBodyProps) => {
  const [typedName, setTypedName] = useState("");

  const requiresName = resourceName != null && resourceName.length > 0;
  const canConfirm = !requiresName || typedName === resourceName;

  return (
    <form
      id="form-confirm"
      onSubmit={(e) => {
        e.preventDefault();
        if (canConfirm) onConfirm();
      }}
      className="space-y-4"
    >
      <DialogHeader>
        <DialogTitle>{title}</DialogTitle>
        <DialogDescription>{message}</DialogDescription>
      </DialogHeader>

      {children}

      {requiresName && (
        <div className="mt-2 space-y-4">
          <Label htmlFor="confirm-stack-delete">
            Type <span className="font-semibold">{resourceName}</span> to
            confirm
          </Label>
          <Input
            id="confirm-resource-name"
            value={typedName}
            onChange={(e) => setTypedName(e.target.value)}
            placeholder={resourceName}
            autoComplete="off"
            autoFocus
          />
        </div>
      )}
      <DialogFooter>
        <Button type="button" variant="ghost" onClick={onCancel}>
          Cancel
        </Button>
        <Button type="submit" variant={variant} disabled={!canConfirm}>
          Confirm
        </Button>
      </DialogFooter>
    </form>
  );
};

export const useConfirm = (
  title: string,
  message: string,
  variant: ConfirmVariant = "default",
): [
  (props: ConfirmDialogProps) => JSX.Element,
  (options?: ConfirmOptions) => Promise<boolean>,
] => {
  const [pending, setPending] = useState<PendingConfirm | null>(null);

  const confirm = (options?: ConfirmOptions) =>
    new Promise<boolean>((resolve) => {
      setPending({ resolve, resourceName: options?.resourceName });
    });

  const handleConfirm = () => {
    pending?.resolve(true);
    setPending(null);
  };

  const handleCancel = () => {
    pending?.resolve(false);
    setPending(null);
  };

  const ConfirmationDialog = ({ children }: ConfirmDialogProps) => {
    return (
      <Dialog
        open={pending != null}
        onOpenChange={(open) => {
          if (!open) handleCancel();
        }}
      >
        <DialogContent>
          <ConfirmDialogBody
            title={title}
            message={message}
            variant={variant}
            resourceName={pending?.resourceName}
            onConfirm={handleConfirm}
            onCancel={handleCancel}
          >
            {children}
          </ConfirmDialogBody>
        </DialogContent>
      </Dialog>
    );
  };

  return [ConfirmationDialog, confirm];
};
