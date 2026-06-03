import { UploadDropzone } from "@/features/upload/components/UploadDropzone";

export const dynamic = "force-dynamic";

export default function UploadsPage() {
  return (
    <main className="mx-auto w-full max-w-4xl px-6 py-12 sm:py-16">
      <header className="mb-8 flex flex-col gap-2">
        <h1 className="text-3xl font-bold tracking-tight text-[#1E1B4B] sm:text-4xl">
          Uploads
        </h1>
        <p className="text-sm text-[#475569] sm:text-base">
          Drop in a resume PDF. We&apos;ll parse it in the background and surface the
          structured version once it&apos;s ready.
        </p>
      </header>

      <section aria-labelledby="upload-dropzone-heading" className="mb-12">
        <h2 id="upload-dropzone-heading" className="sr-only">
          Upload a resume
        </h2>
        <UploadDropzone />
      </section>

      <section aria-labelledby="recent-uploads-heading">
        <div className="mb-3 flex items-baseline justify-between">
          <h2
            id="recent-uploads-heading"
            className="text-lg font-semibold text-[#1E1B4B]"
          >
            Recent uploads
          </h2>
        </div>
        <div className="rounded-xl border border-[#E2E8F0] bg-white px-6 py-10 text-center">
          <p className="text-sm text-[#475569]">Coming soon: list view</p>
        </div>
      </section>
    </main>
  );
}
