"use client";

import { useState } from "react";
import { useMutation } from "@apollo/client";
import { UPDATE_TASK_COMMENT, DELETE_TASK_COMMENT } from "@/lib/graphql/mutations";
import { useToast } from "@/components/ui/toaster";
import { TaskComment } from "@/types";
import { decodeRelayId, formatDateTime, getInitials } from "@/lib/utils";
import { MoreVertical, Pencil, Trash2, Loader2, X, Check } from "lucide-react";

interface CommentListProps {
  comments: TaskComment[];
  onUpdate: () => void;
}

export function CommentList({ comments, onUpdate }: CommentListProps) {
  if (comments.length === 0) {
    return (
      <div className="py-8 text-center text-sm text-slate-500">
        No comments yet. Be the first to comment!
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {comments.map((comment) => (
        <CommentItem key={comment.id} comment={comment} onUpdate={onUpdate} />
      ))}
    </div>
  );
}

interface CommentItemProps {
  comment: TaskComment;
  onUpdate: () => void;
}

function CommentItem({ comment, onUpdate }: CommentItemProps) {
  const { toast } = useToast();
  const [showMenu, setShowMenu] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [editContent, setEditContent] = useState(comment.content);
  const [isDeleting, setIsDeleting] = useState(false);
  const [isSaving, setIsSaving] = useState(false);

  const [updateComment] = useMutation(UPDATE_TASK_COMMENT);
  const [deleteComment] = useMutation(DELETE_TASK_COMMENT);

  const handleSaveEdit = async () => {
    if (!editContent.trim()) {
      toast({
        title: "Error",
        description: "Comment cannot be empty",
        variant: "destructive",
      });
      return;
    }

    setIsSaving(true);
    try {
      const { data } = await updateComment({
        variables: {
          id: decodeRelayId(comment.id),
          content: editContent.trim(),
        },
      });

      if (data?.updateTaskComment?.success) {
        setIsEditing(false);
        toast({
          title: "Comment updated",
          variant: "success",
        });
        onUpdate();
      } else {
        throw new Error(data?.updateTaskComment?.errors?.[0]);
      }
    } catch (error: any) {
      toast({
        title: "Error",
        description: error.message || "Failed to update comment",
        variant: "destructive",
      });
    } finally {
      setIsSaving(false);
    }
  };

  const handleDelete = async () => {
    if (!confirm("Are you sure you want to delete this comment?")) return;

    setIsDeleting(true);
    try {
      const { data } = await deleteComment({
        variables: { id:  decodeRelayId(comment.id) },
      });

      if (data?.deleteTaskComment?.success) {
        toast({
          title: "Comment deleted",
          variant: "success",
        });
        onUpdate();
      } else {
        throw new Error(data?.deleteTaskComment?.errors?.[0]);
      }
    } catch (error: any) {
      toast({
        title: "Error",
        description: error.message || "Failed to delete comment",
        variant: "destructive",
      });
    } finally {
      setIsDeleting(false);
      setShowMenu(false);
    }
  };

  const handleCancelEdit = () => {
    setEditContent(comment.content);
    setIsEditing(false);
  };

  return (
    <div className="group rounded-lg border bg-slate-50 p-4">
      <div className="flex items-start gap-3">
        {/* Avatar */}
        <div className="flex h-8 w-8 flex-shrink-0 items-center justify-center rounded-full bg-primary/10 text-sm font-medium text-primary">
          {getInitials(comment.authorEmail)}
        </div>

        {/* Content */}
        <div className="flex-1 min-w-0">
          <div className="flex items-center justify-between gap-2">
            <div>
              <span className="text-sm font-medium text-slate-900">
                {comment.authorEmail}
              </span>
              <span className="ml-2 text-xs text-slate-500">
                {formatDateTime(comment.createdAt)}
                {comment.updatedAt && comment.updatedAt !== comment.createdAt && (
                  <span className="ml-1">(edited)</span>
                )}
              </span>
            </div>

            {/* Actions */}
            <div className="relative">
              <button
                onClick={() => setShowMenu(!showMenu)}
                className="rounded p-1 text-slate-400 opacity-0 transition-opacity hover:bg-slate-200 hover:text-slate-600 group-hover:opacity-100"
              >
                <MoreVertical className="h-4 w-4" />
              </button>

              {showMenu && (
                <>
                  <div
                    className="fixed inset-0 z-10"
                    onClick={() => setShowMenu(false)}
                  />
                  <div className="absolute right-0 top-6 z-20 w-32 rounded-lg border bg-white py-1 shadow-lg">
                    <button
                      onClick={() => {
                        setShowMenu(false);
                        setIsEditing(true);
                      }}
                      className="flex w-full items-center gap-2 px-3 py-1.5 text-sm text-slate-700 hover:bg-slate-50"
                    >
                      <Pencil className="h-3.5 w-3.5" />
                      Edit
                    </button>
                    <button
                      onClick={handleDelete}
                      disabled={isDeleting}
                      className="flex w-full items-center gap-2 px-3 py-1.5 text-sm text-red-600 hover:bg-red-50"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                      {isDeleting ? "Deleting..." : "Delete"}
                    </button>
                  </div>
                </>
              )}
            </div>
          </div>

          {/* Comment Content */}
          {isEditing ? (
            <div className="mt-2 space-y-2">
              <textarea
                value={editContent}
                onChange={(e) => setEditContent(e.target.value)}
                rows={2}
                className="w-full resize-none rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm outline-none transition-colors focus:border-primary focus:ring-1 focus:ring-primary"
                autoFocus
              />
              <div className="flex gap-2">
                <button
                  onClick={handleSaveEdit}
                  disabled={isSaving}
                  className="inline-flex items-center gap-1 rounded-lg bg-primary px-3 py-1 text-xs font-medium text-primary-foreground hover:bg-primary/90 disabled:opacity-50"
                >
                  {isSaving ? (
                    <Loader2 className="h-3 w-3 animate-spin" />
                  ) : (
                    <Check className="h-3 w-3" />
                  )}
                  Save
                </button>
                <button
                  onClick={handleCancelEdit}
                  className="inline-flex items-center gap-1 rounded-lg px-3 py-1 text-xs font-medium text-slate-600 hover:bg-slate-200"
                >
                  <X className="h-3 w-3" />
                  Cancel
                </button>
              </div>
            </div>
          ) : (
            <p className="mt-1 whitespace-pre-wrap text-sm text-slate-600">
              {comment.content}
            </p>
          )}
        </div>
      </div>
    </div>
  );
}
