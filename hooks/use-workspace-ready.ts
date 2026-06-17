import {
  selectDefaultResumeContent,
  useResumeStore,
} from "@/stores/resume-store";
import { useWorkspaceStore } from "@/stores/workspace-store";

export function useWorkspaceReady() {
  const currentJD = useWorkspaceStore((state) => state.currentJD);
  const defaultResume = useResumeStore(selectDefaultResumeContent);

  return currentJD.trim().length > 0 && defaultResume.length > 0;
}

export function getWorkspaceReadyState() {
  const { currentJD, currentJob } = useWorkspaceStore.getState();
  const defaultResume = selectDefaultResumeContent(useResumeStore.getState());

  return {
    currentJD,
    companyName: currentJob?.company?.trim() ?? "",
    defaultResume,
    isReady: currentJD.trim().length > 0 && defaultResume.length > 0,
  };
}
