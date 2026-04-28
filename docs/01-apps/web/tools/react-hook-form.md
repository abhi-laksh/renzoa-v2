---
id: "tool-react-hook-form"
type: "tool"
name: "React Hook Form"
status: "adopted"
summary: "Form library for [[web]]. Used everywhere with the [[tool-zod]] resolver and the shadcn Form primitive. Uncontrolled by default; Controller for shadcn Select/Combobox."
category: "library"
version: "latest"
docs: "https://react-hook-form.com/"
keywords: ["forms", "react-hook-form", "zod-resolver", "validation"]
updated: "2026-04-27"
tags: ["tool", "frontend", "web", "forms"]
---

## Overview

React Hook Form is the form layer for every form in [[web]]. We pair it with `@hookform/resolvers/zod` so the same Zod schemas that validate tRPC inputs validate the form too. The shadcn `Form` primitive ([[tool-shadcn-ui]]) wraps RHF context for accessible labels + error rendering.

---

## Purpose

- Uncontrolled-by-default forms with minimal re-renders.
- Single source of truth for shape — Zod, shared with the tRPC procedure being submitted.
- Native fit with shadcn `Form`.

---

## Where Used

- [[web]] — every form. Examples:
  - `LoginForm` → submits to [[feature-g-auth]] (`auth.googleSignIn`) — actually triggered by Google ID token callback rather than a manual form, but still wraps the consent state.
  - `LinkedInUrlForm` → [[feature-linkedin-sync]] (`linkedin.sync`).
  - `JobForm` → [[feature-jobs]] (`jobs.create` / `jobs.update`).
  - `ProfileForm` → user profile update.
  - `TailorPromptForm` → [[feature-tailor-resume]] (`tailor.resume`).
  - `CoverLetterPromptForm` → [[feature-tailor-cover-letter]] (`tailor.coverLetter`).
  - `GenerateQaForm` → [[feature-interview-qa]] (`interviewQa.generate`).
  - `GenerateTopicsForm` → [[feature-concept-topics]] (`concepts.extract`).

---

## Setup

- Install: `pnpm --filter web add react-hook-form @hookform/resolvers zod`.
- Co-locate schema with form at [[apps/web/features/<f>/lib/<form>.schema.ts]].

---

## Common Usage

```tsx
const schema = z.object({ url: z.string().url() });
type Values = z.infer<typeof schema>;

const form = useForm<Values>({ resolver: zodResolver(schema), defaultValues: { url: '' } });

const sync = trpc.linkedin.sync.useMutation();

return (
  <Form {...form}>
    <form onSubmit={form.handleSubmit((v) => sync.mutate(v))}>
      <FormField name="url" control={form.control} render={({ field }) => (
        <FormItem>
          <FormLabel>LinkedIn URL</FormLabel>
          <FormControl><Input {...field} /></FormControl>
          <FormMessage />
        </FormItem>
      )} />
      <Button type="submit" disabled={sync.isPending}>Sync</Button>
    </form>
  </Form>
);
```

Patterns:

- Uncontrolled (`register` / `field` spread) by default.
- `Controller` only for shadcn `Select`, `Combobox`, custom contenteditable.
- Submit calls a tRPC mutation; mutation `onSuccess` handles toasts + invalidation.

---

## Config

- No global config — schema-per-form.
- Resolver: `zodResolver` from `@hookform/resolvers/zod`.

---

## Limitations

- File inputs (e.g. PDF upload) are awkward through RHF — for [[feature-upload-pdf]] we use the `useUpload` hook directly, not RHF.

---

## Alternatives

- **Formik** — heavier, more re-renders.
- **TanStack Form** — newer; fine, but RHF + shadcn fit is mature.

---

## Notes

- Re-use Zod schemas from the api workspace package where the shape matches the tRPC input — avoids drift.
