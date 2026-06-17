import { DefaultResumeEditor } from "@/components/profile/default-resume-editor";
import { ProfileJobPreferences } from "@/components/profile/profile-job-preferences";
import { ProfileJobStats } from "@/components/profile/profile-job-stats";
import { ResumeList } from "@/components/profile/resume-list";

function SectionTitle({ children }: { children: React.ReactNode }) {
  return (
    <div className="space-y-4">
      <h2 className="text-3xl font-bold tracking-tight text-foreground">
        {children}
      </h2>
      <hr className="border-border" />
    </div>
  );
}

export default function ProfilePage() {
  return (
    <div className="mx-auto max-w-7xl space-y-14 px-6 py-10">
      <section className="space-y-6">
        <SectionTitle>简历管理</SectionTitle>
        <DefaultResumeEditor />
        <ResumeList />
      </section>

      <section className="space-y-6">
        <SectionTitle>求职记录</SectionTitle>
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
          <ProfileJobStats />

          <ProfileJobPreferences />
        </div>
      </section>
    </div>
  );
}
