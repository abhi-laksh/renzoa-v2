export const RESUMES_LABELS = {
  pageTitle: "Resumes",
  newResume: "Upload resume",
  emptyHeading: "No resumes yet",
  emptyBody: "Upload a PDF to get started.",
  emptyAction: "Upload PDF",
  uploadTitle: "Upload your resume",
  uploadSubtitle: "PDF, max 5 MB. We'll parse and structure it for you.",
  dropLabel: "Drop your PDF here, or click to browse",
} as const;

export const STATUS_LABELS: Record<string, string> = {
  queued: "Queued",
  processing: "Parsing…",
  parsed: "Parsed",
  failed: "Failed",
  failed_to_enqueue: "Failed",
};

export const STATUS_COLORS: Record<string, string> = {
  queued: "text-yellow-700 bg-yellow-50 border-yellow-200",
  processing: "text-blue-700 bg-blue-50 border-blue-200",
  parsed: "text-green-700 bg-green-50 border-green-200",
  failed: "text-red-700 bg-red-50 border-red-200",
  failed_to_enqueue: "text-red-700 bg-red-50 border-red-200",
};
