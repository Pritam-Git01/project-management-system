"use client";

import { useState } from "react";
import { useMutation } from "@apollo/client";
import { CREATE_TASK_COMMENT } from "@/lib/graphql/mutations";
import { useToast } from "@/components/ui/toaster";
import { Send, Loader2, ArrowBigUp, ArrowUp } from "lucide-react";

interface CommentFormProps {
  taskId: string;
  onSuccess: () => void;
}

export function CommentForm({ taskId, onSuccess }: CommentFormProps) {
  const { toast } = useToast();
  const [content, setContent] = useState("");
  const [authorEmail, setAuthorEmail] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const [createComment] = useMutation(CREATE_TASK_COMMENT);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!content.trim()) {
      toast({
        title: "Error",
        description: "Comment content is required",
        variant: "destructive",
      });
      return;
    }

    if (!authorEmail.trim()) {
      toast({
        title: "Error",
        description: "Your email is required",
        variant: "destructive",
      });
      return;
    }

    setIsSubmitting(true);
    try {
      const { data } = await createComment({
        variables: {
          taskId,
          input: {
            content: content.trim(),
            authorEmail: authorEmail.trim(),
          },
        },
      });

      if (data?.createTaskComment?.success) {
        setContent("");
        toast({
          title: "Comment added",
          description: "Your comment has been posted.",
          variant: "success",
        });
        onSuccess();
      } else {
        throw new Error(
          data?.createTaskComment?.errors?.[0] || "Failed to add comment"
        );
      }
    } catch (error: any) {
      toast({
        title: "Error",
        description: error.message || "Failed to add comment",
        variant: "destructive",
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="mb-4 space-y-3">
      <div>
        <input
          type="email"
          value={authorEmail}
          onChange={(e) => setAuthorEmail(e.target.value)}
          placeholder="Your email"
          className="h-9 w-full rounded-lg border border-slate-200 bg-white px-3 text-sm outline-none transition-colors focus:border-primary focus:ring-1 focus:ring-primary"
        />
      </div>
      <div className="flex gap-2 relative">
        <textarea
          value={content}
          onChange={(e) => setContent(e.target.value)}
          placeholder="Write a comment..."
          rows={4}
          className="flex-1 pr-12 resize-none rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm outline-none transition-colors focus:border-primary focus:ring-1 focus:ring-primary"
        />
        <button
          type="submit"
          disabled={isSubmitting || !content.trim() || !authorEmail.trim()}
          className="flex absolute right-2 bottom-2 p-2  rounded-full items-center justify-center bg-primary text-primary-foreground transition-colors hover:bg-primary/90 disabled:opacity-50"
        >
          {isSubmitting ? (
            <Loader2 className="size-3.5 animate-spin" />
          ) : (
            <ArrowUp className="size-3.5" />
          )}
        </button>
      </div>
    </form>
  );
}
