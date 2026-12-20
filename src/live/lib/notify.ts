// Centralized notifications on top of the existing shadcn toast.
// All future feature code should call `notify.*` instead of importing toast directly.
import { toast } from "@live/hooks/use-toast";

export const notify = {
  success: (title: string, description?: string) =>
    toast({ title, description }),
  error: (title: string, descriptionOrError?: string | Error) =>
    toast({
      title,
      description:
        descriptionOrError instanceof Error
          ? descriptionOrError.message
          : descriptionOrError,
      variant: "destructive",
    }),
  warning: (title: string, description?: string) =>
    toast({ title, description }),
  info: (title: string, description?: string) =>
    toast({ title, description }),
  /** Wrap a promise and toast on resolve/reject. */
  async promise<T>(p: Promise<T>, msgs: { loading?: string; success: string; error: string }): Promise<T> {
    try {
      const r = await p;
      notify.success(msgs.success);
      return r;
    } catch (e) {
      notify.error(msgs.error, e as Error);
      throw e;
    }
  },
};
