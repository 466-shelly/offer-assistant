"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { MoreHorizontal, Pencil, Trash2 } from "lucide-react";
import { toast } from "sonner";

import { JobFormModal } from "@/components/offer/job-form-modal";
import { JobStatusSelector } from "@/components/job-status-selector";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { createJobUpdatedAt, formatJobUpdatedAt, type Job, type JobStatus } from "@/lib/jobs";
import { useJobsStore } from "@/stores/jobs-store";
import { useWorkspaceStore } from "@/stores/workspace-store";
import { cn } from "@/lib/utils";

export function JobCard({ job }: { job: Job }) {
  const router = useRouter();
  const setCurrentJob = useWorkspaceStore((state) => state.setCurrentJob);
  const updateJob = useJobsStore((state) => state.updateJob);
  const deleteJob = useJobsStore((state) => state.deleteJob);

  const [editOpen, setEditOpen] = useState(false);
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);

  const handleCardClick = () => {
    setCurrentJob(job);
    router.push("/workspace");
  };

  const handleEditSave = (values: {
    company: string;
    title: string;
    jd: string;
  }) => {
    updateJob(job.id, {
      company: values.company,
      title: values.title,
      jd: values.jd,
      updatedAt: createJobUpdatedAt(),
    });
    toast.success("岗位信息已更新", { position: "top-center" });
  };

  const handleStatusChange = (status: JobStatus) => {
    updateJob(job.id, {
      status,
      updatedAt: createJobUpdatedAt(),
    });
    toast.success(`状态已更新为「${status}」`, { position: "top-center" });
  };

  const handleDelete = () => {
    deleteJob(job.id);
    setDeleteOpen(false);
    toast.success("岗位卡片已删除", { position: "top-center" });
  };

  return (
    <>
      <article
        className="group relative flex min-h-[196px] flex-col rounded-3xl bg-[#F7F9F5] p-6 transition-all hover:bg-[#F2F6EF] hover:shadow-md"
      >
        <div className="absolute right-5 top-5 z-10">
          <JobStatusSelector
            status={job.status}
            onStatusChange={handleStatusChange}
          />
        </div>

        <button
          type="button"
          onClick={handleCardClick}
          className="flex flex-1 flex-col text-left outline-none focus-visible:ring-2 focus-visible:ring-primary/30 rounded-2xl"
        >
          <div className="pr-24">
            <h3 className="text-2xl font-bold leading-tight text-foreground">
              {job.company}
            </h3>
            <p className="mt-2 text-base leading-relaxed text-muted-foreground">
              {job.title}
            </p>
          </div>
        </button>

        <div className="mt-auto flex items-center justify-between pt-6">
          <p className="text-sm text-muted-foreground">
            {formatJobUpdatedAt(job.updatedAt)}
          </p>

          <DropdownMenu open={menuOpen} onOpenChange={setMenuOpen}>
            <DropdownMenuTrigger
              className={cn(
                "inline-flex size-8 items-center justify-center rounded-full text-muted-foreground transition-colors hover:bg-background/80 hover:text-foreground",
                menuOpen && "bg-background/80 text-foreground",
              )}
              onClick={(event) => event.stopPropagation()}
              aria-label="更多操作"
            >
              <MoreHorizontal className="size-4" />
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" side="top" className="min-w-36">
              <DropdownMenuItem
                onClick={(event) => {
                  event.stopPropagation();
                  setMenuOpen(false);
                  setEditOpen(true);
                }}
              >
                <Pencil className="size-4" />
                编辑岗位JD
              </DropdownMenuItem>
              <DropdownMenuItem
                variant="destructive"
                onClick={(event) => {
                  event.stopPropagation();
                  setMenuOpen(false);
                  setDeleteOpen(true);
                }}
              >
                <Trash2 className="size-4" />
                删除卡片
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </article>

      <JobFormModal
        open={editOpen}
        mode="edit"
        job={job}
        onClose={() => setEditOpen(false)}
        onSubmit={handleEditSave}
      />

      <AlertDialog open={deleteOpen} onOpenChange={setDeleteOpen}>
        <AlertDialogContent className="sm:max-w-md">
          <AlertDialogHeader>
            <AlertDialogTitle>确认删除该岗位卡片？</AlertDialogTitle>
            <AlertDialogDescription>
              将永久删除「{job.company} · {job.title}」的求职记录，此操作不可撤销。
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>取消</AlertDialogCancel>
            <AlertDialogAction
              className="bg-destructive text-white hover:bg-destructive/90"
              onClick={handleDelete}
            >
              确认删除
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
}
