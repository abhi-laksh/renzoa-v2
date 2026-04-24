export const RESUME_ENDPOINTS = {
  base: "/resumes",
  upload: "/resumes/upload",
  detail: (id: string) => `/resumes/${id}`,
  download: (id: string) => `/resumes/${id}/download`,
} as const;

export const RESUME_QUERY_KEYS = {
  all: ["resumes"] as const,
  list: (params?: Record<string, unknown>) =>
    ["resumes", "list", params ?? {}] as const,
  detail: (id: string) => ["resumes", "detail", id] as const,
};
