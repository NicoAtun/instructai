import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { type ComponentType, type ReactNode, useState } from "react";

interface ConfirmDialogProps {
  /** Trigger element. When provided, the dialog opens on click. */
  trigger?: ReactNode;
  /** Dialog title. */
  title: string;
  /** Dialog description shown beneath the title. */
  description: string;
  /** Confirm button label (defaults to "Confirm"). */
  confirmLabel?: string;
  /** Cancel button label (defaults to "Cancel"). */
  cancelLabel?: string;
  /** Confirm handler. Called when the user clicks the confirm button. */
  onConfirm: () => void | Promise<void>;
  /** Optional Lucide icon shown in the header. */
  icon?: ComponentType<{ className?: string }>;
  /** When true, the confirm button uses the destructive variant. */
  destructive?: boolean;
  /** Disable the confirm button (e.g. while a mutation is pending). */
  confirmDisabled?: boolean;
  /** Show a pending label on the confirm button. */
  confirmPending?: boolean;
  /** Pending label text (defaults to "Working…"). */
  confirmPendingLabel?: string;
  /** data-ocid for the dialog root. */
  dataOcid?: string;
  /** Optional className for the trigger wrapper. */
  triggerClassName?: string;
}

/**
 * Confirmation dialog built on Radix AlertDialog. Provides close, cancel,
 * Escape, focus trapping, and restoration automatically via Radix. The
 * trigger can be any element; when omitted the dialog is controlled
 * externally (callers pass `open`/`onOpenChange` via the underlying
 * AlertDialog if needed — but the common case is a trigger button).
 */
export function ConfirmDialog({
  trigger,
  title,
  description,
  confirmLabel = "Confirm",
  cancelLabel = "Cancel",
  onConfirm,
  icon: Icon,
  destructive = false,
  confirmDisabled = false,
  confirmPending = false,
  confirmPendingLabel = "Working…",
  dataOcid = "admin.confirm_dialog",
  triggerClassName,
}: ConfirmDialogProps) {
  const [open, setOpen] = useState(false);

  async function handleConfirm() {
    await onConfirm();
    setOpen(false);
  }

  return (
    <AlertDialog open={open} onOpenChange={setOpen}>
      {trigger && (
        <AlertDialogTrigger asChild className={triggerClassName}>
          {trigger}
        </AlertDialogTrigger>
      )}
      <AlertDialogContent data-ocid={dataOcid}>
        <AlertDialogHeader>
          {Icon && (
            <span className="mb-1 flex size-9 items-center justify-center rounded-md bg-secondary text-foreground">
              <Icon className="size-5" aria-hidden />
            </span>
          )}
          <AlertDialogTitle>{title}</AlertDialogTitle>
          <AlertDialogDescription>{description}</AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel data-ocid={`${dataOcid}.cancel_button`}>
            {cancelLabel}
          </AlertDialogCancel>
          <AlertDialogAction
            onClick={handleConfirm}
            disabled={confirmDisabled || confirmPending}
            data-ocid={`${dataOcid}.confirm_button`}
            className={cn(
              destructive && buttonVariants({ variant: "destructive" }),
            )}
          >
            {confirmPending ? confirmPendingLabel : confirmLabel}
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}
