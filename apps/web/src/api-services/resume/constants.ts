export const RESUME_ENDPOINTS = {
  upload: "/resumes/upload",
  list: "/resumes",
  detail: (id: string) => `/resumes/${id}`,
  delete: (id: string) => `/resumes/${id}`,
  download: (id: string) => `/resumes/${id}/download`,
} as const;

export const RESUME_QUERY_KEYS = {
  all: ["resumes"] as const,
  list: (params?: Record<string, unknown>) => ["resumes", "list", params] as const,
  detail: (id: string) => ["resumes", "detail", id] as const,
};
