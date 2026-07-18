import { ResumeList } from "@/features/resumes/components/ResumeList";

export const dynamic = "force-dynamic";
export const metadata = { title: "Resumes — Renzoa" };

export default function ResumesPage() {
  return (
    <div className="max-w-5xl">
      <div className="mb-8">
        <h1 className="font-serif text-3xl tracking-tight text-[#2a1a10]">Resumes</h1>
        <p className="mt-1 text-sm text-[#2a1a10]/60">Your uploaded and parsed resumes.</p>
      </div>
      <ResumeList />
    </div>
  );
}
