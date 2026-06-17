import { create } from "zustand";
import { persist } from "zustand/middleware";

export type ParsedResume = {
  id: string;
  fileName: string;
  content: string;
  isDefault: boolean;
};

type LegacyResumePersist = {
  defaultResume?: string;
  defaultResumeFileName?: string;
  resumes?: ParsedResume[];
};

type ResumeState = {
  resumes: ParsedResume[];
  addResume: (content: string, fileName: string) => ParsedResume;
  removeResume: (id: string) => void;
  setDefaultResumeId: (id: string) => void;
};

function createResumeId() {
  if (typeof crypto !== "undefined" && "randomUUID" in crypto) {
    return crypto.randomUUID();
  }

  return `${Date.now()}-${Math.random().toString(36).slice(2, 9)}`;
}

function normalizeResumes(resumes: ParsedResume[]): ParsedResume[] {
  if (resumes.length === 0) {
    return [];
  }

  const defaultIndex = resumes.findIndex((resume) => resume.isDefault);

  if (defaultIndex === -1) {
    return resumes.map((resume, index) => ({
      ...resume,
      isDefault: index === 0,
    }));
  }

  return resumes.map((resume, index) => ({
    ...resume,
    isDefault: index === defaultIndex,
  }));
}

function migrateLegacyPersist(persisted: LegacyResumePersist): ParsedResume[] {
  if (persisted.resumes && persisted.resumes.length > 0) {
    return normalizeResumes(persisted.resumes);
  }

  const legacyContent = persisted.defaultResume?.trim() ?? "";
  if (!legacyContent) {
    return [];
  }

  return [
    {
      id: createResumeId(),
      fileName: persisted.defaultResumeFileName?.trim() || "默认简历",
      content: legacyContent,
      isDefault: true,
    },
  ];
}

export function selectDefaultResume(
  state: Pick<ResumeState, "resumes">,
): ParsedResume | null {
  return state.resumes.find((resume) => resume.isDefault) ?? null;
}

export function selectDefaultResumeContent(
  state: Pick<ResumeState, "resumes">,
): string {
  return selectDefaultResume(state)?.content.trim() ?? "";
}

export function selectDefaultResumeFileName(
  state: Pick<ResumeState, "resumes">,
): string {
  return selectDefaultResume(state)?.fileName ?? "";
}

export const useResumeStore = create<ResumeState>()(
  persist(
    (set) => ({
      resumes: [],

      addResume: (content, fileName) => {
        const trimmedContent = content.trim();
        const trimmedFileName = fileName.trim() || "未命名简历";
        const resume: ParsedResume = {
          id: createResumeId(),
          fileName: trimmedFileName,
          content: trimmedContent,
          isDefault: false,
        };

        set((state) => {
          const isFirst = state.resumes.length === 0;

          return {
            resumes: normalizeResumes([
              ...state.resumes,
              { ...resume, isDefault: isFirst },
            ]),
          };
        });

        return resume;
      },

      removeResume: (id) =>
        set((state) => {
          const removing = state.resumes.find((resume) => resume.id === id);
          const remaining = state.resumes.filter((resume) => resume.id !== id);

          if (remaining.length === 0) {
            return { resumes: [] };
          }

          if (removing?.isDefault) {
            return {
              resumes: normalizeResumes(
                remaining.map((resume, index) => ({
                  ...resume,
                  isDefault: index === 0,
                })),
              ),
            };
          }

          return { resumes: normalizeResumes(remaining) };
        }),

      setDefaultResumeId: (id) =>
        set((state) => ({
          resumes: state.resumes.map((resume) => ({
            ...resume,
            isDefault: resume.id === id,
          })),
        })),
    }),
    {
      name: "offerring-default-resume",
      merge: (persistedState, currentState) => {
        const persisted = persistedState as LegacyResumePersist | undefined;

        return {
          ...currentState,
          resumes: migrateLegacyPersist(persisted ?? {}),
        };
      },
    },
  ),
);
